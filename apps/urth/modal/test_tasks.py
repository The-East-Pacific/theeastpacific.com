"""Unit tests for the allowlisted backstage recipe registry."""

from __future__ import annotations

import unittest

import tasks


SOURCES = [
    {
        "id": "S1",
        "title": "Test Nation",
        "revid": 123,
        "timestamp": "2026-01-01T00:00:00Z",
        "wikitext": (
            "The '''Test Nation''' has a population of 10 million. Its area is 100 km2. "
            "The word ''hamiy'' means blood. It was founded in 1999 after the Long Council."
        ),
        "wiki_url": "https://tep.wiki/wiki/Test_Nation",
        "revision_url": "https://tep.wiki/index.php?title=Test_Nation&oldid=123",
    }
]


class RecipeRegistryTests(unittest.TestCase):
    def test_known_recipes_are_registered(self):
        self.assertEqual(
            set(tasks.RECIPES),
            {
                "snapshot.review",
                "conlang.extract_lexicon",
                "chronicle.extract_events",
                "founding.review",
                "neighbors.brief",
            },
        )

    def test_unknown_recipe_is_rejected(self):
        with self.assertRaises(ValueError):
            tasks.get_recipe("not.a.task")

    def test_build_request_is_strict_and_uses_recipe_prompt(self):
        payload = tasks.build_request("snapshot.review", {}, SOURCES)
        self.assertEqual(payload["messages"][0]["role"], "system")
        self.assertIn("fact-checking", payload["messages"][0]["content"])
        self.assertIn('id="S1"', payload["messages"][1]["content"])
        self.assertTrue(payload["response_format"]["json_schema"]["strict"])
        self.assertEqual(payload["response_format"]["json_schema"]["name"], "snapshot_review")

    def test_conlang_recipe_schema_has_blueprint_fields(self):
        payload = tasks.build_request("conlang.extract_lexicon", {"language": "Test"}, SOURCES)
        item = payload["response_format"]["json_schema"]["schema"]["properties"]["entries"]["items"]
        self.assertEqual(
            set(item["properties"]),
            {
                "headword",
                "romanization",
                "ipa",
                "kind",
                "partOfSpeech",
                "gloss",
                "notes",
                "quote",
                "sourceId",
            },
        )
        self.assertEqual(item["properties"]["kind"]["enum"], ["word", "phrase", "affix", "name"])


class VerificationTests(unittest.TestCase):
    def test_snapshot_verification_checks_quotes_and_source(self):
        parsed = {
            "findings": [
                {
                    "field": "population",
                    "note": "Population shown.",
                    "quote": "population of 10 million",
                    "severity": "high",
                    "sourceId": "S1",
                },
                {
                    "field": "area",
                    "note": "Invented quote should be dropped.",
                    "quote": "this text is not on the page",
                    "severity": "medium",
                    "sourceId": "S1",
                },
                {
                    "field": "gdp",
                    "note": "Unknown source should be dropped.",
                    "quote": "area is 100 km2",
                    "severity": "low",
                    "sourceId": "S9",
                },
            ]
        }
        result, dropped = tasks.verify_output("snapshot.review", {}, SOURCES, parsed)
        self.assertEqual(len(result["findings"]), 1)
        self.assertEqual(result["findings"][0]["field"], "population")
        self.assertEqual(dropped, 2)

    def test_conlang_verification_keeps_sourced_rows_only(self):
        parsed = {
            "entries": [
                {
                    "headword": "hamiy",
                    "romanization": "",
                    "ipa": "",
                    "kind": "word",
                    "partOfSpeech": "noun",
                    "gloss": "blood",
                    "notes": "",
                    "quote": "The word hamiy means blood.",
                    "sourceId": "S1",
                },
                {
                    "headword": "hamiy",
                    "romanization": "",
                    "ipa": "",
                    "kind": "word",
                    "partOfSpeech": "noun",
                    "gloss": "duplicate",
                    "notes": "",
                    "quote": "The word hamiy means blood.",
                    "sourceId": "S1",
                },
                {
                    "headword": "invented",
                    "romanization": "",
                    "ipa": "",
                    "kind": "word",
                    "partOfSpeech": "noun",
                    "gloss": "nothing",
                    "notes": "",
                    "quote": "not present anywhere",
                    "sourceId": "S1",
                },
            ]
        }
        result, dropped = tasks.verify_output("conlang.extract_lexicon", {}, SOURCES, parsed)
        self.assertEqual(len(result["entries"]), 1)
        self.assertEqual(result["entries"][0]["headword"], "hamiy")
        self.assertEqual(result["entries"][0]["status"], "source-backed")
        self.assertEqual(dropped, 2)

    def test_chronicle_verification_requires_dated_source_quote(self):
        parsed = {
            "events": [
                {
                    "dateText": "1999",
                    "year": 1999,
                    "actors": ["Test Nation"],
                    "places": [],
                    "event": "Founded after the Long Council",
                    "quote": "founded in 1999 after the Long Council",
                    "sourceId": "S1",
                    "confidence": "high",
                },
                {
                    "dateText": "1200",
                    "year": 1200,
                    "actors": [],
                    "places": [],
                    "event": "Invented event",
                    "quote": "founded in 1200",
                    "sourceId": "S1",
                    "confidence": "low",
                },
            ]
        }
        result, dropped = tasks.verify_output("chronicle.extract_events", {}, SOURCES, parsed)
        self.assertEqual(len(result["events"]), 1)
        self.assertEqual(result["events"][0]["year"], 1999)
        self.assertEqual(dropped, 1)

    def test_neighbors_brief_requires_verified_quotes(self):
        parsed = {
            "government": {
                "value": "A federal republic.",
                "quote": "The Test Nation is a monarchy.",
            },
            "geography": {
                "value": "Borders a warm sea.",
                "quote": "borders a warm sea to the south",
            },
            "populationEconomy": {
                "value": "Population of 10 million.",
                "quote": "population of 10 million",
            },
            "context": {"value": "", "quote": ""},
        }
        result, dropped = tasks.verify_output("neighbors.brief", {}, SOURCES, parsed)
        self.assertEqual(result["government"]["value"], "")
        self.assertEqual(result["populationEconomy"]["value"], "Population of 10 million.")
        self.assertEqual(result["context"]["value"], "")
        self.assertEqual(dropped, 2)

    def test_founding_verification_drops_unquoted_notes(self):
        parsed = {
            "notes": [
                {
                    "topic": "population",
                    "note": "The sketch population is far above this source figure.",
                    "quote": "population of 10 million",
                    "severity": "medium",
                    "sourceId": "S1",
                },
                {
                    "topic": "border",
                    "note": "No evidence for this claim.",
                    "quote": "borders a warm sea to the south",
                    "severity": "high",
                    "sourceId": "S1",
                },
            ]
        }
        result, dropped = tasks.verify_output("founding.review", {}, SOURCES, parsed)
        self.assertEqual(len(result["notes"]), 1)
        self.assertEqual(result["notes"][0]["topic"], "population")
        self.assertEqual(dropped, 1)


if __name__ == "__main__":
    unittest.main()
