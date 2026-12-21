import runpy
import unittest
from pathlib import Path
from unittest.mock import Mock


class Delivery(unittest.TestCase):
    def setUp(self):
        self.download = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'blender/media.py'))['download']
        self.connect = Mock()
        self.download.__globals__['HTTPSConnection'] = self.connect
        self.response = self.connect.return_value.getresponse.return_value
        self.response.status = 200

    def test_scoped_delivery(self):
        for url in ['https://im.runware.ai/image/a.png?sig=example',
                    'https://api.pruna.ai/v1/predictions/delivery/b.jpg',
                    'https://cdn.wavespeed.ai/photo.png',
                    'https://d2h7xmz5gqybh9.cloudfront.net/output/d.png']:
            with self.assertRaises(ValueError):
                self.download(url)
            self.response.read.side_effect = [b'\x89PNG\r\n\x1a\n', b'data']
            self.assertEqual(self.download(url, live_router_image=True)[0], '.png')
            self.connect.return_value.request.assert_called_with('GET', '/' + url.split('/', 3)[-1])

    def test_reject(self):
        for url in ['https://im.runware.ai/other/a.png', 'https://im.runware.ai/image/%2e%2e/a.png',
                    'https://cdn.wavespeed.ai.example.com/a.png', 'http://im.runware.ai/image/a.png']:
            with self.assertRaises(ValueError):
                self.download(url, live_router_image=True)
        self.connect.assert_not_called()
        self.response.status = 302
        with self.assertRaises(ValueError):
            self.download('https://cdn.wavespeed.ai/a.png', live_router_image=True)
        self.assertEqual(self.connect.call_count, 1)
