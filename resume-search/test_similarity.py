import unittest
from similarity import cosine_similarity, rank

class SearchTests(unittest.TestCase):
    def test_scale(self):
        self.assertAlmostEqual(cosine_similarity([1,2],[3,6]),1)
    def test_zero(self):
        self.assertEqual(cosine_similarity([0],[1]),0)
    def test_invalid(self):
        for v in ([],[1,2],[float("nan")]):
            with self.assertRaises(ValueError):
                cosine_similarity(v,[1])
    def test_query(self):
        self.assertEqual(rank("NLP embeddings")[0][1],"Language lab")
        self.assertEqual(rank("ospf")[0][1],"Network lab")

    def test_mysql_vectors(self):
        from similarity import rank_embeddings
        rows = [dict(filename="B",resume_text="demo",embedding="[1,0]"),
                dict(filename="A",resume_text="demo",embedding=[0,1])]
        result = rank_embeddings([0,2], rows)
        self.assertEqual([r["filename"] for r in result], ["A","B"])
        self.assertEqual(result[0]["score"],1)
