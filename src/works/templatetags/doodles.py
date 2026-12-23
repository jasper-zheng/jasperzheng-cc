from html.parser import HTMLParser

from django import template
from django.utils.html import escape, format_html
from django.utils.safestring import mark_safe

register = template.Library()


class WorkDoodleParser(HTMLParser):
    """Rebuild only doodle spans, escaping all other source text verbatim."""

    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.lines = [0]
        for line in source.split('\n'):
            self.lines.append(self.lines[-1] + len(line) + 1)
        self.cursor = 0
        self.parts = []
        self.spans = []

    def replace_tag(self, markup, length=None):
        line, column = self.getpos()
        start = self.lines[line - 1] + column
        self.parts.extend((escape(self.source[self.cursor:start]), markup))
        self.cursor = start + length if length else self.source.index('>', start) + 1

    def handle_starttag(self, tag, attrs):
        if tag != 'span':
            return
        attrs = dict(attrs)
        doodle = attrs.get('data-doodle')
        self.spans.append(bool(doodle))
        if not doodle:
            return
        opening = format_html('<span data-doodle="{}"', doodle)
        if attrs.get('data-note'):
            opening += format_html(' data-note="{}"', attrs['data-note'])
        if 'data-waveform' in attrs:
            opening += ' data-waveform'
        self.replace_tag(opening + '>', len(self.get_starttag_text()))

    def handle_startendtag(self, tag, attrs):
        # A self-closing tag cannot wrap a phrase.
        pass

    def handle_endtag(self, tag):
        if tag == 'span' and self.spans and self.spans.pop():
            self.replace_tag('</span>')


@register.filter
def work_doodles(value):
    if '<span' not in value.lower():
        return escape(value)
    parser = WorkDoodleParser(value)
    try:
        parser.feed(value)
        parser.close()
    except AssertionError:  # HTMLParser rejects malformed marked sections.
        return escape(value)
    if parser.spans:
        return escape(value)
    parser.parts.append(escape(value[parser.cursor:]))
    return mark_safe(''.join(parser.parts))
