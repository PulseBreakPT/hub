"""Offline regression fixtures for the public character importer."""
import unittest
from bs4 import BeautifulSoup
from sync_characters import index_data, portrait, section_links
class TestCharacterImport(unittest.TestCase):
    def test_exact_card_portrait_without_alt(self):
        soup=BeautifulSoup('<h2>Playable leads</h2><a href="/more/characters/jason-duval"><picture><source srcset="/img/characters/jason-duval-600.webp 600w"><img src="/img/characters/jason-duval-300.webp"></picture>Jason Duval</a><h2>Supporting cast</h2><a href="/more/characters/test"><img src="/img/characters/another-300.webp">Hidden (spoiler)</a>',"html.parser")
        rows=index_data(soup)
        self.assertEqual(rows["jason-duval"]["group"],"Playable leads")
        self.assertTrue(rows["jason-duval"]["photo"].endswith("jason-duval-600.webp"))
        self.assertTrue(rows["test"]["spoiler"])
    def test_wrong_portrait_is_not_used(self):
        soup=BeautifulSoup('<img src="/img/characters/another-300.webp" alt="Another">',"html.parser")
        self.assertIsNone(portrait(soup,"jason-duval","Jason Duval"))
    def test_relationship_excludes_hidden(self):
        soup=BeautifulSoup('<h2>Who they deal with</h2><ul><li><a href="/more/characters/lucia-caminos">Lucia Caminos</a></li><li><a href="/more/characters/test">Hidden (spoiler)</a></li></ul><h2>Other characters</h2>',"html.parser")
        self.assertEqual(len(section_links(soup,"who they deal with","character")),1)
if __name__=="__main__":unittest.main()
