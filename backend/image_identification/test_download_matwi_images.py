import http.client
import unittest
from unittest.mock import patch

from backend.image_identification.download_matwi_images import _request_range


class _Response:
    status = 206
    headers = {"Content-Range": "bytes 10-12/100"}

    def __init__(self, data=None, error=None):
        self.data = data
        self.error = error

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False

    def read(self):
        if self.error:
            raise self.error
        return self.data


class DownloadMatwiImagesTests(unittest.TestCase):
    @patch("backend.image_identification.download_matwi_images.time.sleep")
    @patch("backend.image_identification.download_matwi_images.urllib.request.urlopen")
    def test_incomplete_range_response_is_retried(self, urlopen, sleep):
        urlopen.side_effect = [
            _Response(error=http.client.IncompleteRead(b"x", 2)),
            _Response(data=b"xyz"),
        ]

        data, total_size = _request_range("https://example.test/archive", 10, 12)

        self.assertEqual(data, b"xyz")
        self.assertEqual(total_size, 100)
        self.assertEqual(urlopen.call_count, 2)
        sleep.assert_called_once_with(1)


if __name__ == "__main__":
    unittest.main()
