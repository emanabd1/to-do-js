document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'todo_tasks_v1';
  const taskInput = document.getElementById('task-input');
  const addBtn = document.getElementById('task-input-btn');
  const big = document.querySelector('.big');

  const activeCountEl = document.querySelector('.active h5');
  const completedCountEl = document.querySelector('.completed h5');
  const totalCountEl = document.querySelector('.total h5');

  let tasks = [];

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        tasks = JSON.parse(raw);
        return;
      } catch (e) {
        tasks = [];
      }
    }
    // No saved tasks, initialise from existing DOM .task nodes
    const existing = Array.from(document.querySelectorAll('.task'));
    tasks = existing.map((el, idx) => {
      const p = el.querySelector('p');
      const checkbox = p ? p.querySelector('input[type="checkbox"]') : null;
      const text = p ? p.textContent.trim() : `Task ${idx+1}`;
      return { id: Date.now() + idx, text, completed: !!(checkbox && checkbox.checked) };
    });
    save();
  }

  function updateCounts() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;
    activeCountEl.textContent = active;
    completedCountEl.textContent = completed;
    totalCountEl.textContent = total;
  }

  function createTaskElement(task) {
    const wrap = document.createElement('div');
    wrap.className = 'task';

    const p = document.createElement('p');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!task.completed;
    checkbox.addEventListener('change', () => {
      task.completed = checkbox.checked;
      save();
      render();
    });

    const span = document.createElement('span');
    span.textContent = ' ' + task.text;
    span.style.marginLeft = '8px';
    if (task.completed) span.className = 'done';

    p.appendChild(checkbox);
    p.appendChild(span);
    wrap.appendChild(p);

    const del = document.createElement('i');
    del.className = 'material-icons';
    del.textContent = 'delete';
    del.style.cursor = 'pointer';
    del.title = 'Delete';
    del.addEventListener('click', () => {
      tasks = tasks.filter(t => t.id !== task.id);
      save();
      render();
    });

    const edit = document.createElement('i');
    edit.className = 'material-icons';
    edit.textContent = 'edit';
    edit.style.cursor = 'pointer';
    edit.title = 'Edit';
    edit.addEventListener('click', () => startEditing(task, span));

    wrap.appendChild(del);
    wrap.appendChild(edit);

    if (task.completed) wrap.classList.add('completed');

    return wrap;
  }

  function startEditing(task, spanEl) {
    const input = document.createElement('input');
    input.type = 'text';
    input.value = task.text;
    input.style.flex = '1';
    spanEl.replaceWith(input);
    input.focus();
    input.setSelectionRange(0, input.value.length);

    function finish(saveEdit) {
      if (saveEdit) {
        const v = input.value.trim();
        if (v) task.text = v;
      }
      const newSpan = document.createElement('span');
      newSpan.textContent = ' ' + task.text;
      if (task.completed) newSpan.className = 'done';
      newSpan.style.marginLeft = '8px';
      input.replaceWith(newSpan);
      save();
      render();
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') finish(true);
      if (e.key === 'Escape') finish(false);
    });
    input.addEventListener('blur', () => finish(true));
  }

  function clearExistingRenderedList() {
    const existingList = document.getElementById('tasks-list');
    if (existingList) existingList.remove();
  }

  function render() {
    clearExistingRenderedList();
    const list = document.createElement('div');
    list.id = 'tasks-list';
    tasks.forEach(t => list.appendChild(createTaskElement(t)));
    const stats = document.querySelector('.container');
    if (stats && stats.parentNode) stats.parentNode.insertBefore(list, stats.nextSibling);
    else big.appendChild(list);
    updateCounts();
  }

  addBtn.addEventListener('click', () => {
    const value = taskInput.value.trim();
    if (!value) return;
    const task = { id: Date.now(), text: value, completed: false };
    tasks.push(task);
    taskInput.value = '';
    save();
    render();
    taskInput.focus();
  });

  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addBtn.click();
  });

  load();
  render();
});
