const $ = s => document.querySelector(s);

// 1. Dark mode (saved)
if (localStorage.theme === 'dark') document.body.classList.add('dark');
$('#themeBtn').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.theme = document.body.classList.contains('dark') ? 'dark' : 'light';
});

// 2. Mobile menu
$('#menuBtn').addEventListener('click', () => $('nav ul').classList.toggle('open'));

// 3. Live clock (home page)
const clock = $('#clock');
if (clock) {
  const tick = () => clock.textContent = new Date().toLocaleString();
  tick();
  setInterval(tick, 1000);
}

// 4. Study timer
const timeBox = $('#time');
if (timeBox) {
  let left = 25 * 60, timer = null;
  const show = () => {
    const m = String(Math.floor(left / 60)).padStart(2, '0');
    const s = String(left % 60).padStart(2, '0');
    timeBox.textContent = m + ':' + s;
  };
  $('#minutes').addEventListener('change', () => {
    clearInterval(timer); timer = null;
    left = parseInt($('#minutes').value) * 60;
    $('#timerMsg').textContent = '';
    show();
  });
  $('#startBtn').addEventListener('click', () => {
    if (timer) return;
    timer = setInterval(() => {
      left--;
      show();
      if (left <= 0) {
        clearInterval(timer); timer = null;
        $('#timerMsg').textContent = 'Time is up!';
      }
    }, 1000);
  });
  $('#stopBtn').addEventListener('click', () => { clearInterval(timer); timer = null; });
  $('#resetBtn').addEventListener('click', () => {
    clearInterval(timer); timer = null;
    left = parseInt($('#minutes').value) * 60;
    $('#timerMsg').textContent = '';
    show();
  });
}

// 5. Daily planner (saved in localStorage)
const taskForm = $('#taskForm');
if (taskForm) {
  let tasks = JSON.parse(localStorage.tasks || '[]');
  const showTasks = () => {
    const list = $('#taskList');
    list.innerHTML = '';
    tasks.forEach((t, i) => {
      const li = document.createElement('li');
      li.textContent = t + ' ';
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.addEventListener('click', () => {
        tasks.splice(i, 1);
        localStorage.tasks = JSON.stringify(tasks);
        showTasks();
      });
      li.appendChild(del);
      list.appendChild(li);
    });
    $('#taskCount').textContent = 'Total tasks: ' + tasks.length;
  };
  taskForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#taskName').value.trim();
    if (name.length < 3) {
      $('#taskErr').textContent = 'Task needs at least 3 characters';
      return;
    }
    $('#taskErr').textContent = '';
    tasks.push(name);
    localStorage.tasks = JSON.stringify(tasks);
    taskForm.reset();
    showTasks();
  });
  showTasks();
}

// 6. Tips from XML with search
const tipBody = $('#tipBody');
if (tipBody) {
  let tips = [];
  const showTips = () => {
    const q = $('#search').value.toLowerCase();
    tipBody.innerHTML = '';
    const list = tips.filter(t => (t.title + t.cat + t.text).toLowerCase().includes(q));
    if (!list.length) {
      tipBody.innerHTML = '<tr><td colspan="3">No tips found.</td></tr>';
      return;
    }
    list.forEach(t => {
      const tr = document.createElement('tr');
      [t.title, t.cat, t.text].forEach(v => {
        const td = document.createElement('td');
        td.textContent = v;
        tr.appendChild(td);
      });
      tipBody.appendChild(tr);
    });
  };
  fetch('tips.xml').then(r => r.text()).then(x => {
    const doc = new DOMParser().parseFromString(x, 'text/xml');
    const get = (n, tag) => n.getElementsByTagName(tag)[0].textContent;
    tips = [...doc.getElementsByTagName('tip')].map(n => ({
      title: get(n, 'title'), cat: get(n, 'category'), text: get(n, 'text')
    }));
    showTips();
  }).catch(() => {
    tipBody.innerHTML = '<tr><td colspan="3">Run with a local server (VS Code Live Server) to load tips.xml.</td></tr>';
  });
  $('#search').addEventListener('input', showTips);
}

// 7. Feedback form validation
const form = $('#contactForm');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    const check = (id, test, msg) => {
      const bad = !test($('#' + id).value.trim());
      $('#' + id + 'Err').textContent = bad ? msg : '';
      if (bad) ok = false;
    };
    check('name', v => v.length >= 3, 'Name needs at least 3 characters');
    check('email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email');
    check('phone', v => /^[6-9]\d{9}$/.test(v), 'Enter a valid 10-digit mobile number');
    check('msg', v => v.length >= 10, 'Message needs at least 10 characters');
    $('#thanks').textContent = ok ? 'Thank you! Your feedback has been submitted.' : '';
    if (ok) form.reset();
  });
}
