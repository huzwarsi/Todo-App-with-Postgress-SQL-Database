console.log('JS is running');

const { createClient } = supabase;

const supabaseUrl = 'https://ncihmgmahtmpluaisdwn.supabase.co';
const anonkey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5jaWhtZ21haHRtcGx1YWlzZHduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyMTA3NTUsImV4cCI6MjA4NTc4Njc1NX0._SAamLu0-dbEWXVHLAYqAwpCS63gFTqYNeGM5VJqUzQ';
const supabaseClient = createClient(supabaseUrl, anonkey);

const input = document.querySelector('#taskInput');
const addTaskBtn = document.querySelector('#addTask');
const listContainer = document.querySelector('#List-container');

window.addEventListener('DOMContentLoaded', loadTasks);
addTaskBtn.addEventListener('click', addTask);

// ================= ADD TASK =================
async function addTask() {
    const taskValue = input.value.trim();
    if (!taskValue) return alert('Bhai kuch to likho');

    // ✅ Insert + get inserted row with ID
    const { data, error } = await supabaseClient
        .from('todos')
        .insert({ data: taskValue, iscompleted: false })
        .select()
        .single();

    if (error) {
        console.log('Insert Error:', error);
        return;
    }

    // ✅ Call TaskLoader with new row
    TaskLoader(data);

    input.value = '';
}

// ================= LOAD TASKS =================
async function loadTasks() {
    const { data, error } = await supabaseClient
        .from('todos')
        .select();

    if (error) {
        console.log('Fetch Error:', error);
        return;
    }

    listContainer.innerHTML = ''; // Prevent duplicates

    data.forEach(task => TaskLoader(task));
}

// ================= TASK LOADER =================
function TaskLoader(taskValue) {
    const li = document.createElement('li');
    li.id = taskValue.id;

    const checkBox = document.createElement('input');
    checkBox.type = 'checkbox';
    checkBox.checked = taskValue.iscompleted;
    checkBox.classList.add('checkBox');
    // checkBox.classList.toggle('completed')
    li.appendChild(checkBox);

    const taskText = document.createElement('span');
    taskText.innerText = taskValue.data;
    li.appendChild(taskText);

    const editBtn = document.createElement('button');
    editBtn.innerText = 'Edit';
    editBtn.classList.add('edit-btn');
    li.appendChild(editBtn);

    const delBtn = document.createElement('button');
    delBtn.innerText = 'Delete';
    delBtn.classList.add('delete-btn');
    li.appendChild(delBtn);

    listContainer.appendChild(li);

    // ===== CHECKBOX UPDATE =====
    checkBox.addEventListener('click', async () => {
        const isCompleted = checkBox.checked;
        checkBox.classList.toggle('completed', isCompleted)
        taskText.classList.toggle('completed', isCompleted)

        
        const { error } = await supabaseClient
            .from('todos')
            .update({ iscompleted: isCompleted })
            .eq('id', li.id);

        if (error) console.log('Update Error:', error);
    });

    // ===== DELETE =====
    delBtn.addEventListener('click', async () => {
        await supabaseClient
            .from('todos')
            .delete()
            .eq('id', li.id);

        li.remove();
    });

    // ===== EDIT =====
    editBtn.addEventListener('click', () => {
        const newTask = prompt('Edit your task:', taskText.innerText);

        if (!newTask || newTask.trim() === '') {
            return alert('bhai kuch to likho......');
        }

        taskText.innerText = newTask.trim();
    });
}
