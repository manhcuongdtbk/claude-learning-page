#!/usr/bin/env python3
"""Nhật ký thay đổi của trang học: CHANGELOG.md là nguồn chữ duy nhất.

  python3 changelog.py build            chép CHANGELOG.md vào site/data.json (khoá `changelog`, màn Nhật ký)
  python3 changelog.py check            data.json khớp CHANGELOG.md chưa (check.py gọi hàm này)
  python3 changelog.py release 0.12.0 [--fix-version <link Jira>]
                                        in tiêu đề + nội dung GitHub Release của bản đó

Cú pháp CHANGELOG.md (kiểu CHANGELOG của Agile Prism): mỗi bản 1 tiêu đề `## v<bản> (dd/mm/yyyy) – <tiêu đề>`
(tiêu đề có thể bỏ; mục cũ không có số bản: `## dd/mm/yyyy`), dưới là các dòng `- …`. Mới nhất ở đầu.
Màn Nhật ký hiện `<bản>[ – <tiêu đề>]: <các dòng nối bằng " · ">`.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
PAGE = 'https://claude.ai/artifact/34zkECYQ3Do5o19fxAZmUQ'  # trang học (chỉ người được mời mở được)
HEAD = re.compile(r'^## (?:v?(?P<label>.+?) \((?P<dd>\d{2})/(?P<mm>\d{2})/(?P<yyyy>\d{4})\)(?: – (?P<title>.+))?|(?P<dd2>\d{2})/(?P<mm2>\d{2})/(?P<yyyy2>\d{4}))$')


def parse(path=os.path.join(ROOT, 'CHANGELOG.md')):
    """Trả danh sách {label, d, items} theo thứ tự trong file."""
    out, cur = [], None
    for n, line in enumerate(open(path, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if line.startswith('## '):
            m = HEAD.match(line)
            if not m:
                sys.exit(f'CHANGELOG.md dòng {n}: tiêu đề sai cú pháp "## v<bản> (dd/mm/yyyy) – <tiêu đề>": {line}')
            if m['label']:
                label = m['label'] + (' – ' + m['title'] if m['title'] else '')
                cur = {'label': label, 'd': f"{m['yyyy']}-{m['mm']}-{m['dd']}", 'items': []}
            else:
                cur = {'label': None, 'd': f"{m['yyyy2']}-{m['mm2']}-{m['dd2']}", 'items': []}
            out.append(cur)
        elif line.startswith('- '):
            if cur is None:
                sys.exit(f'CHANGELOG.md dòng {n}: dòng "- " nằm trước tiêu đề bản đầu tiên')
            cur['items'].append(line[2:].strip())
    for e in out:
        if not e['items']:
            sys.exit(f"CHANGELOG.md: bản {e['label'] or e['d']} chưa có dòng nào")
    return out


def to_data(entries):
    return [{'d': e['d'], 'n': (e['label'] + ': ' if e['label'] else '') + ' · '.join(e['items'])} for e in entries]


def check(site=os.path.join(ROOT, 'site')):
    """Trả None khi khớp, ngược lại câu báo lỗi."""
    data = json.load(open(os.path.join(site, 'data.json'), encoding='utf-8'))
    want = to_data(parse())
    if data.get('changelog') != want:
        return 'data.json `changelog` lệch CHANGELOG.md → chạy python3 changelog.py build'
    if want and not want[0]['n'].startswith(data['version']):
        return f"bản đầu CHANGELOG.md không bắt đầu bằng version của data.json ({data['version']})"
    return None


def build(site=os.path.join(ROOT, 'site')):
    p = os.path.join(site, 'data.json')
    data = json.load(open(p, encoding='utf-8'))
    data['changelog'] = to_data(parse())
    open(p, 'w', encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=1))  # giữ đúng định dạng cũ
    print(f"đã ghi {len(data['changelog'])} dòng nhật ký vào {p}")


def release(version, fix_url=None):
    pat = re.compile(rf'(?:Bản )?{re.escape(version)}(?![\d.])')
    hit = next(((e, pat.match(e['label'])) for e in parse() if e['label'] and pat.match(e['label'])), None)
    if not hit:
        sys.exit(f'không thấy bản {version} trong CHANGELOG.md')
    e, mt = hit
    y, m, d = e['d'].split('-')
    rest = e['label'][mt.end():].strip()
    print(f'Tiêu đề: v{version}{" " + rest if rest else ""}')  # = tên Fix version Jira + " – <tiêu đề>" (CPB-124)
    print(f'Tag: v{version} (tạo mới, trỏ main)\n')
    print(f'Mở trang: {PAGE} (chỉ người được mời mở được)\n')
    print('\n'.join('- ' + i for i in e['items']))
    print('\nMọi thay đổi trước đó: màn "Nhật ký cập nhật" trên trang hoặc CHANGELOG.md.')
    if fix_url:
        print(f'Kế hoạch bản này trên Jira (Fix version): {fix_url}')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['build']:
        build()
    elif a[:1] == ['check']:
        err = check()
        print(err or 'PASS: data.json khớp CHANGELOG.md')
        sys.exit(1 if err else 0)
    elif a[:1] == ['release'] and len(a) >= 2:
        release(a[1], a[a.index('--fix-version') + 1] if '--fix-version' in a else None)
    else:
        sys.exit(__doc__)
