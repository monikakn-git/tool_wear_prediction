"""Download only labeled MATWI images from the official dataset archives."""

import argparse
import concurrent.futures
import csv
import http.client
import json
import os
import re
import struct
import time
import urllib.error
import urllib.request
import zlib
from pathlib import Path, PurePosixPath


DATASET_API = (
    "https://rdr.kuleuven.be/api/datasets/:persistentId/"
    "?persistentId=doi:10.48804/GK6LHH"
)
DOWNLOAD_URL = "https://rdr.kuleuven.be/api/access/datafile/{file_id}"
RANGE_CHUNK_SIZE = 16 * 1024 * 1024
MAX_MERGED_GAP = 64 * 1024


def _request_range(url, start=None, end=None, suffix=None):
    if suffix is not None:
        range_header = "bytes=-{}".format(suffix)
    else:
        range_header = "bytes={}-{}".format(start, end)

    last_error = None
    for attempt in range(4):
        request = urllib.request.Request(
            url,
            headers={"Range": range_header, "User-Agent": "MATWI-image-trainer/1.0"},
        )
        try:
            with urllib.request.urlopen(request, timeout=180) as response:
                content_range = response.headers.get("Content-Range", "")
                match = re.fullmatch(r"bytes (\d+)-(\d+)/(\d+)", content_range)
                if response.status != 206 or not match:
                    raise RuntimeError(
                        "Server did not honor requested byte range: status={}, range={}".format(
                            response.status, content_range
                        )
                    )
                actual_start, actual_end = int(match.group(1)), int(match.group(2))
                if suffix is None and (actual_start != start or actual_end != end):
                    raise RuntimeError(
                        "Server returned unexpected range {}-{} for {}-{}".format(
                            actual_start, actual_end, start, end
                        )
                    )
                data = response.read()
                if len(data) != actual_end - actual_start + 1:
                    raise RuntimeError("Incomplete byte-range response.")
                return data, int(match.group(3))
        except (
            http.client.IncompleteRead,
            urllib.error.URLError,
            TimeoutError,
            OSError,
        ) as exc:
            last_error = exc
            if attempt < 3:
                time.sleep(2 ** attempt)
    raise RuntimeError("Could not retrieve {}: {}".format(range_header, last_error))


def _normalize_dataset_path(value):
    parts = PurePosixPath(value.replace("\\", "/")).parts
    if parts and parts[0].lower() == "matwi":
        parts = parts[1:]
    if not parts or any(part in ("", ".", "..") for part in parts):
        raise ValueError("Unsafe or empty dataset path: {}".format(value))
    return "/".join(parts)


def _load_targets(labels_path):
    targets = {}
    with open(labels_path, newline="", encoding="utf-8-sig") as source:
        for row in csv.DictReader(source):
            image_file = (row.get("ImageFile") or "").strip()
            wear = (row.get("wear") or "").strip()
            wear_type = (row.get("type") or "").strip()
            if not image_file or not wear or not wear_type:
                continue
            relative_path = _normalize_dataset_path(image_file)
            set_match = re.match(r"Set(\d+)/", relative_path)
            if not set_match:
                raise ValueError("Unexpected MATWI image path: {}".format(image_file))
            key = (int(set_match.group(1)), relative_path)
            label = (float(wear), wear_type)
            if key in targets and targets[key] != label:
                raise ValueError("Conflicting labels for {}".format(image_file))
            targets[key] = label
    if not targets:
        raise ValueError("No rows with image, wear, and wear-type labels were found.")
    return targets


def _dataset_files():
    with urllib.request.urlopen(DATASET_API, timeout=60) as response:
        payload = json.load(response)
    files = payload["data"]["latestVersion"]["files"]
    return {
        row["dataFile"]["filename"]: row["dataFile"]
        for row in files
        if row.get("dataFile", {}).get("filename")
    }


def _central_directory(file_id):
    url = DOWNLOAD_URL.format(file_id=file_id)
    tail, total_size = _request_range(url, suffix=65557)
    end_offset = tail.rfind(b"PK\x05\x06")
    if end_offset < 0:
        raise ValueError("ZIP end record not found for datafile {}.".format(file_id))
    end_record = struct.unpack_from("<4s4H2LH", tail, end_offset)
    entry_count, directory_size, directory_offset = (
        end_record[4],
        end_record[5],
        end_record[6],
    )
    if 0xFFFFFFFF in (directory_size, directory_offset) or entry_count == 0xFFFF:
        raise ValueError("ZIP64 archives are not supported by this downloader.")
    directory, _ = _request_range(
        url, directory_offset, directory_offset + directory_size - 1
    )

    entries = []
    offset = 0
    while offset + 46 <= len(directory) and directory[offset : offset + 4] == b"PK\x01\x02":
        record = struct.unpack_from("<4s6H3L5H2L", directory, offset)
        name_length, extra_length, comment_length = record[10:13]
        encoded_name = directory[offset + 46 : offset + 46 + name_length]
        encoding = "utf-8" if record[3] & 0x800 else "cp437"
        name = encoded_name.decode(encoding)
        if name.lower().endswith((".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff")):
            entries.append(
                {
                    "name": name,
                    "encoded_name": encoded_name,
                    "method": record[4],
                    "compressed_size": record[8],
                    "uncompressed_size": record[9],
                    "local_offset": record[16],
                    "flags": record[3],
                }
            )
        offset += 46 + name_length + extra_length + comment_length

    if len(entries) == 0 and entry_count:
        raise ValueError("No image entries found in datafile {}.".format(file_id))
    return url, total_size, entries


def _image_groups(entries):
    ordered = sorted(entries, key=lambda entry: entry["local_offset"])
    groups = []
    for entry in ordered:
        if entry["flags"] & 0x1:
            raise ValueError("Encrypted ZIP entries are not supported.")
        if entry["method"] not in (0, 8):
            raise ValueError("Unsupported ZIP compression method {}.".format(entry["method"]))
        if not groups:
            groups.append([entry])
            continue
        previous = groups[-1][-1]
        approximate_end = (
            previous["local_offset"]
            + 30
            + len(previous["encoded_name"])
            + previous["compressed_size"]
        )
        if entry["local_offset"] - approximate_end <= MAX_MERGED_GAP:
            groups[-1].append(entry)
        else:
            groups.append([entry])
    return groups


def _download_group(url, file_id, group, total_size, temp_dir, images_dir):
    first = group[0]
    last = group[-1]
    start = first["local_offset"]
    approximate_end = (
        last["local_offset"]
        + 30
        + len(last["encoded_name"])
        + last["compressed_size"]
        + MAX_MERGED_GAP
    )
    end = min(total_size - 1, approximate_end)
    group_length = end - start + 1
    temp_path = temp_dir / "Set{}_{}_{}.part".format(
        re.match(r"Set(\d+)/", first["name"]).group(1),
        file_id,
        start,
    )
    existing_length = temp_path.stat().st_size if temp_path.exists() else 0
    if existing_length > group_length:
        temp_path.unlink()
        existing_length = 0

    offset = existing_length
    with open(temp_path, "ab") as output:
        while offset < group_length:
            chunk_end = min(group_length - 1, offset + RANGE_CHUNK_SIZE - 1)
            data, _ = _request_range(url, start + offset, start + chunk_end)
            output.write(data)
            output.flush()
            offset += len(data)

    output_paths = []
    with open(temp_path, "rb") as source:
        for entry in group:
            local_position = entry["local_offset"] - start
            source.seek(local_position)
            header = source.read(30)
            if len(header) != 30 or header[:4] != b"PK\x03\x04":
                raise ValueError("Invalid local ZIP header for {}".format(entry["name"]))
            local = struct.unpack("<4s5H3L2H", header)
            name_length, extra_length = local[9], local[10]
            local_name = source.read(name_length)
            if local_name != entry["encoded_name"] or local[3] != entry["method"]:
                raise ValueError("ZIP directory/header mismatch for {}".format(entry["name"]))
            data_start = local_position + 30 + name_length + extra_length
            source.seek(data_start)
            compressed = source.read(entry["compressed_size"])
            if len(compressed) != entry["compressed_size"]:
                raise ValueError("Incomplete image data for {}".format(entry["name"]))
            if entry["method"] == 0:
                image_bytes = compressed
            else:
                image_bytes = zlib.decompress(compressed, -15)
            if len(image_bytes) != entry["uncompressed_size"]:
                raise ValueError("Unexpected image size for {}".format(entry["name"]))

            relative = _normalize_dataset_path(entry["name"])
            destination = images_dir.joinpath(*PurePosixPath(relative).parts)
            destination.parent.mkdir(parents=True, exist_ok=True)
            partial = destination.with_suffix(destination.suffix + ".part")
            with open(partial, "wb") as target:
                target.write(image_bytes)
            os.replace(str(partial), str(destination))
            output_paths.append(destination)

    temp_path.unlink()
    return output_paths


def _download_set(set_number, file_meta, targets, temp_dir, images_dir):
    file_id = file_meta["id"]
    url, total_size, all_entries = _central_directory(file_id)
    wanted = {
        path: label
        for (number, path), label in targets.items()
        if number == set_number
    }
    entry_by_path = {}
    for entry in all_entries:
        normalized = _normalize_dataset_path(entry["name"])
        if normalized in wanted:
            entry_by_path[normalized] = entry

    missing = sorted(set(wanted) - set(entry_by_path))
    if missing:
        raise ValueError(
            "Set {} is missing {} labeled images from its archive (e.g. {}).".format(
                set_number, len(missing), missing[:3]
            )
        )

    pending = []
    for relative, entry in entry_by_path.items():
        destination = images_dir.joinpath(*PurePosixPath(relative).parts)
        if destination.exists() and destination.stat().st_size == entry["uncompressed_size"]:
            continue
        pending.append(entry)

    group_count = 0
    for group in _image_groups(pending):
        group_count += 1
        _download_group(url, file_id, group, total_size, temp_dir, images_dir)

    expected_bytes = sum(entry["uncompressed_size"] for entry in entry_by_path.values())
    print(
        "Set {}: {} labeled images ready ({} MB image data, {} transfer group(s)).".format(
            set_number, len(entry_by_path), expected_bytes // 1_000_000, group_count
        ),
        flush=True,
    )
    return len(entry_by_path), expected_bytes


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", required=True, help="Local MATWI data directory.")
    parser.add_argument("--workers", type=int, default=4, help="Concurrent set downloads.")
    parser.add_argument("--dry-run", action="store_true", help="Inspect labels and archive availability.")
    args = parser.parse_args()
    data_dir = Path(args.data_dir).expanduser().resolve()
    labels_path = data_dir / "labels.csv"
    if not labels_path.is_file():
        parser.error("Expected labels.csv at {}".format(labels_path))
    if args.workers < 1:
        parser.error("--workers must be at least 1")

    targets = _load_targets(labels_path)
    files = _dataset_files()
    set_files = {}
    for filename, metadata in files.items():
        match = re.fullmatch(r"Set(\d+)\.zip", filename)
        if match:
            set_files[int(match.group(1))] = metadata

    requested_sets = sorted({number for number, _ in targets})
    missing_sets = [number for number in requested_sets if number not in set_files]
    if missing_sets:
        raise ValueError("Official MATWI archive list is missing sets: {}".format(missing_sets))

    print(
        "Prepared {} unique labeled image paths across {} tool sets.".format(
            len(targets), len(requested_sets)
        ),
        flush=True,
    )
    if args.dry_run:
        for number in requested_sets:
            print(
                "Set {}: {} labeled images; archive {} MB.".format(
                    number,
                    sum(1 for set_id, _ in targets if set_id == number),
                    set_files[number]["filesize"] // 1_000_000,
                )
            )
        return

    temp_dir = data_dir / ".image-download-temp"
    images_dir = data_dir / "images"
    temp_dir.mkdir(parents=True, exist_ok=True)
    images_dir.mkdir(parents=True, exist_ok=True)

    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as executor:
        futures = [
            executor.submit(
                _download_set,
                number,
                set_files[number],
                targets,
                temp_dir,
                images_dir,
            )
            for number in requested_sets
        ]
        results = [future.result() for future in futures]

    print(
        "Finished: {} labeled images, {} MB.".format(
            sum(result[0] for result in results),
            sum(result[1] for result in results) // 1_000_000,
        ),
        flush=True,
    )


if __name__ == "__main__":
    main()
