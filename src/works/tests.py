from datetime import date

from django.test import SimpleTestCase, TestCase
from django.utils.html import escape

from .models import Work
from .templatetags.doodles import work_doodles


class WorkDoodleTests(SimpleTestCase):
    def test_plain_text_and_unsupported_tags_remain_literal(self):
        for value in ('', 'A & B < 3 &amp;', '<b>bold</b>', '<span>sound</span>',
                      '<span data-doodle="circle">unfinished', '<![oops]><span>'):
            with self.subTest(value=value):
                self.assertEqual(work_doodles(value), escape(value))

    def test_nested_and_multiline_doodles(self):
        value = ('Sound\n<span data-doodle="circle"><span data-doodle="sparkle">'
                 'and light</span></span>\n<span data-doodle="wave" data-waveform>music</span>')
        self.assertEqual(work_doodles(value), value)

    def test_only_doodle_attributes_survive(self):
        value = ('<span onclick="run()" data-doodle="wave" style="color:red" '
                 'data-note="&quot; &gt; &lt;img&gt;">A & B<script>run()</script></span>')
        self.assertEqual(work_doodles(value), (
            '<span data-doodle="wave" data-note="&quot; &gt; &lt;img&gt;">'
            'A &amp; B&lt;script&gt;run()&lt;/script&gt;</span>'
        ))


class WorkCardTests(TestCase):
    def test_title_on_cards_and_work_page(self):
        title = '<span data-doodle="circle" data-note="listen!">↑↑↑%</span> - sound'
        work = Work.objects.create(
            work_id='rrr', work_type=3, display_in_press=True, title=title,
            date=date(2026, 1, 1), front_image='demo.jpg',
        )
        for url in ('/', '/works/', '/works/?filter=music', '/works/rrr'):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertContains(response, title, count=1)
                self.assertContains(response, 'js/doodles.js', count=1)
                self.assertContains(response, 'css/doodles.css', count=1)
        work.refresh_from_db()
        self.assertEqual(work.title, title)

    def test_summary_renders_on_both_pages_without_changing_storage(self):
        summary = 'A <span data-doodle="circle" data-note="listen!">sound installation</span>'
        work = Work.objects.create(
            work_id='demo', work_type=3, display_in_press=True, title='Demo',
            summary=summary, date=date(2026, 1, 1), front_image='demo.jpg',
        )
        for url in ('/', '/works/', '/works/?filter=music'):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertContains(response, f'<div class="work-summary"><p>{summary}</p></div>')
                self.assertContains(response, 'js/doodles.js', count=1)
                self.assertContains(response, 'css/doodles.css', count=1)
        self.assertNotContains(self.client.get('/works/?filter=research'), 'sound installation')
        work.refresh_from_db()
        self.assertEqual(work.summary, summary)
