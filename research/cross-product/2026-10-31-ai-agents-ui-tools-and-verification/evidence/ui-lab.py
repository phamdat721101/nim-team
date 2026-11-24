#!/usr/bin/env python3
"""Synthetic local browser-verification lab. Standard library only."""
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json
import sqlite3
import sys

DB = Path(sys.argv[1] if len(sys.argv) > 1 else '.nim/ui-agent-lab.sqlite')
DB.parent.mkdir(parents=True, exist_ok=True)
with sqlite3.connect(DB) as connection:
    connection.execute('CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, title TEXT, state TEXT)')

HTML = '''<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>UI verification lab</title>
<style>body{font:17px system-ui;background:#f3f5f7;color:#18202b;margin:0}main{max-width:760px;margin:36px auto;padding:24px;background:white;border-radius:12px}h1{font-size:29px}label{display:block;margin-top:18px}input,select,button{font:inherit;padding:12px;box-sizing:border-box}input,select{width:100%;margin-top:7px;border:1px solid #82909f;border-radius:5px}button{margin-top:18px;border:0;border-radius:5px;background:#1554ac;color:white;cursor:pointer}#pretend{background:#6e4b23}li{padding:12px;border-bottom:1px solid #ddd}#notice{padding:14px;background:#e7effa;margin-top:16px}[data-state=error]{color:#9c1828}small{display:block;color:#536170;margin-top:8px}@media(max-width:600px){main{margin:12px;padding:18px}button{display:block;width:100%}}</style>
<main><h1>UI verification lab</h1><p>A local synthetic app for testing what counts as evidence.</p>
<form id="task-form" novalidate><label for="title">Task title</label><input id="title" autocomplete="off">
<label for="state">Task status</label><select id="state"><option>Open</option><option>In review</option></select>
<button id="save" type="submit">Save task</button> <button id="pretend" type="button">Pretend save (intentional defect)</button></form>
<small>The second button deliberately updates the UI without saving.</small>
<div id="notice" role="status" data-state="idle">Ready</div><h2>Tasks</h2><ul id="tasks"></ul></main>
<script>
const title=document.querySelector('#title'),state=document.querySelector('#state'),list=document.querySelector('#tasks'),notice=document.querySelector('#notice');
function announce(text,kind){notice.textContent=text;notice.dataset.state=kind;notice.setAttribute('role',kind==='error'?'alert':'status');}
function render(tasks){list.replaceChildren();if(!tasks.length){const li=document.createElement('li');li.textContent='No tasks saved';list.append(li);}for(const task of tasks){const li=document.createElement('li');li.textContent=task.title+' — '+task.state+' (record '+task.id+')';li.dataset.id=task.id;list.append(li);}}
async function load(){const response=await fetch('/api/tasks');render(await response.json());}
document.querySelector('#task-form').addEventListener('submit',async event=>{event.preventDefault();announce('Saving…','loading');try{const response=await fetch('/api/tasks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:title.value,state:state.value})});const task=await response.json();if(!response.ok){announce(task.error,'error');return;}await load();announce('Saved record '+task.id,'success');}catch(error){announce('Network failure','error');console.error(error);}});
document.querySelector('#pretend').addEventListener('click',()=>{const li=document.createElement('li');li.textContent=title.value+' — '+state.value+' (unverified)';list.append(li);announce('Saved successfully','success');});
load();</script></html>'''


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def send_json(self, status, value):
        data = json.dumps(value).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == '/api/tasks':
            with sqlite3.connect(DB) as connection:
                rows = connection.execute('SELECT id,title,state FROM tasks ORDER BY id').fetchall()
            self.send_json(200, [dict(zip(['id', 'title', 'state'], row)) for row in rows])
        elif self.path == '/':
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.end_headers()
            self.wfile.write(HTML.encode())
        elif self.path == '/favicon.ico':
            self.send_response(204)
            self.end_headers()
        else:
            self.send_json(404, {'error': 'Not found'})

    def do_POST(self):
        if self.path != '/api/tasks':
            self.send_json(404, {'error': 'Not found'})
            return
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if size > 4096:
                self.send_json(413, {'error': 'Too large'})
                return
            task = json.loads(self.rfile.read(size))
            title = task.get('title', '').strip()
            state = task.get('state', '')
            if len(title) < 3 or state not in {'Open', 'In review'}:
                self.send_json(422, {'error': 'Title needs at least 3 characters and status must be valid'})
                return
            with sqlite3.connect(DB) as connection:
                cursor = connection.execute('INSERT INTO tasks(title,state) VALUES (?,?)', (title, state))
                record = {'id': cursor.lastrowid, 'title': title, 'state': state}
            self.send_json(201, record)
        except (ValueError, AttributeError):
            self.send_json(400, {'error': 'Invalid request'})


print('UI_LAB_READY http://127.0.0.1:18764', flush=True)
HTTPServer(('127.0.0.1', 18764), Handler).serve_forever()
