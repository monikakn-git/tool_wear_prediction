import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.image_identification.tool_classifier import TOOL_CATEGORIES, ToolClassifier
from backend.database.models import Base
from backend.tool_catalogue.catalogue_service import ToolCatalogueService
from backend.tool_catalogue.knowledge_base import TOOL_CATEGORIES as CATEGORY_DEFINITIONS


class ToolClassifierTests(unittest.TestCase):
    def test_classifier_categories_match_catalogue_definitions(self):
        self.assertEqual(set(TOOL_CATEGORIES), set(CATEGORY_DEFINITIONS))
        self.assertEqual(len(TOOL_CATEGORIES), 23)

    def test_heuristic_abstains_when_image_has_no_discriminating_shape_cues(self):
        with tempfile.TemporaryDirectory() as directory:
            classifier = ToolClassifier(str(Path(directory) / "missing.joblib"))
        with patch.object(
            ToolClassifier,
            "_extract_shape_features",
            return_value=[1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
        ):
            result = classifier.get_default_prediction(
                pil_img=Image.new("RGB", (32, 32)),
                cv_img=np.zeros((32, 32, 3), dtype=np.uint8),
                features=np.zeros(1),
            )
        self.assertEqual(result["category"], "Unknown")
        self.assertEqual(result["top_3_predictions"], [])
        self.assertTrue(result["requires_confirmation"])

    def test_training_rejects_missing_category_examples(self):
        with tempfile.TemporaryDirectory() as directory:
            classifier = ToolClassifier(str(Path(directory) / "missing.joblib"))
            with self.assertRaisesRegex(ValueError, "every supported category"):
                classifier.train_on_directory(directory)

    def test_default_catalogue_seeding_adds_missing_tools_once(self):
        engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(engine)
        session_factory = sessionmaker(bind=engine)
        with patch("backend.tool_catalogue.catalogue_service.SessionLocal", session_factory):
            service = ToolCatalogueService()
            first_seed = service.seed_default_tools()
            second_seed = service.seed_default_tools()
        engine.dispose()
        self.assertEqual(first_seed["seeded"], 30)
        self.assertEqual(second_seed["seeded"], 0)


if __name__ == "__main__":
    unittest.main()
