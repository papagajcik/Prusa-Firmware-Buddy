import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch, MagicMock
from server import load_printers, normalize_status, get_status, NoRedirect

class CompanionTests(unittest.TestCase):
    def config(self, row):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "printers.local.json"
            p.write_text(json.dumps({"printers": [row]}))
            return load_printers(p)
    def test_allowed(self):
        self.assertIn("mk4", self.config({"id":"mk4","name":"MK4S","host":"192.168.1.5","api_key":"test-key"}))
    def test_external_rejected(self):
        with self.assertRaises(ValueError):
            self.config({"id":"mk4","name":"MK4S","host":"8.8.8.8","api_key":"test-key"})
    def test_url_injection_rejected(self):
        with self.assertRaises(ValueError):
            self.config({"id":"mk4","name":"MK4S","host":"192.168.1.5/path","api_key":"test-key"})
    def test_payload(self):
        result = normalize_status({"printer":{"state":"PRINTING","temp_nozzle":210},"job":{"progress":23}})
        self.assertEqual(result["job"]["progress"], 23)
        self.assertIsNone(result["temp_bed"])
    def test_bad_payload(self):
        with self.assertRaises(ValueError):
            normalize_status({"printer":{}})
    def test_get_only(self):
        opener = MagicMock()
        opener.open.return_value.__enter__.return_value.read.return_value = b'{"printer":{"state":"IDLE"}}'
        with patch("server.build_opener", return_value=opener):
            self.assertEqual(get_status({"host":"192.168.1.5","api_key":"key"})["state"], "IDLE")
        req = opener.open.call_args.args[0]
        self.assertEqual(req.get_method(), "GET")
        self.assertEqual(req.full_url, "http://192.168.1.5/api/v1/status")
        self.assertEqual(req.get_header("X-api-key"), "key")
    def test_no_redirect(self):
        self.assertIsNone(NoRedirect().redirect_request(None,None,None,None,None,None))

if __name__ == "__main__":
    unittest.main()
