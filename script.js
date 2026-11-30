$(document).ready(function() {
    
    // Stores the currently selected task filter
let currentFilter = 'all';

// Expands and collapses the additional task options
$("#toggleTaskOptions").on('click', function() {

// Checks whether the options are currently hidden
    const optionsAreHidden = $("#taskOptions").is(":hidden");

// Slides the options open or closed
    $("#taskOptions").slideToggle();

// Updates the button text based on the current state
    if (optionsAreHidden) {
        $(this).text("- Hide options");
    } else {
        $(this).text("+ More options");
    }
});

// Stores the ID of the task currently being edited
let taskToEdit = null;

// Creates a Bootstrap modal instance for editing tasks
const editModal = new bootstrap.Modal(
    document.getElementById('editTaskModal')
);

    // Arrays for weekday and month names
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const displayWeekDay = $("#day");
    const displayDate = $("#dayNumber");
    const displayMonth = $("#month");
    const displayYear = $("#year");

    // Get current date information for the date-time widget
    const day = new Date();
    let nameOfDay = weekdays[day.getDay()];
    let numberOfDay = day.getDate();
    let month = months[day.getMonth()];
    let year = day.getFullYear();

    //Get day suffix
    const getDaySuffix = (d) => {
        if (d > 3 && d < 21) return "th";
        switch (d % 10) {
            case 1: return "st";
            case 2: return "nd";
            case 3: return "rd";
            default: return "th";
        }
    };

    // Populate date elements in the UI
    displayWeekDay.text(nameOfDay);
    displayDate.text(numberOfDay + getDaySuffix(numberOfDay));
    displayMonth.text(month);
    displayYear.text(year);

    // Load tasks from localStorage or initialize empty array
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    const addButton = $("#addButton");
    const taskInput = $("#taskInput");
    const errorMessage = $("#errorMessage");
    const taskPriority = $("#taskPriority");
    const taskDueDate = $("#taskDueDate");


    // Clear error styling and messages when user starts typing
    taskInput.on('input', () => {
        taskInput.removeClass('input-error');
        errorMessage.text('');
    });

    // Allow adding tasks by pressing the Enter key
     taskInput.on('keydown', (event) => {
    if (event.key === 'Enter') {
        addButton.click();
    }
});

    // Saves the current tasks array to browser localStorage as a JSON string.
    function saveData() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }


    //Updates the progress bar width and the completed-to-total task count display.
    function updateProgress() {
        const progressCountTotal= $(".totalTask");
        const progressCountDone = $(".totalTaskdone");
        
        const progressFill = $(".progress-fill");
        let totalTaskCount = tasks.length;
        let totalTaskDoneCount = tasks.filter(t => t.Status === 'done').length;

        let percentage = 0;
        if (totalTaskCount > 0) {
            percentage = (totalTaskDoneCount / totalTaskCount) * 100;
        }

        progressFill.width(`${percentage}%`);
        progressCountTotal.text(totalTaskCount);
        progressCountDone.text(totalTaskDoneCount);
        }
        
    //Dynamically renders the task list into the DOM and attaches event listeners to action buttons.

    function renderTaskList() {
        const taskListContainer = $("#taskList");

        let todoListHTML = '';

        const filteredTasks = tasks.filter((task) => {

        if (currentFilter === 'active') {
        return task.Status === 'not done';
    }

    if (currentFilter === 'completed') {
        return task.Status === 'done';}
    return true;
});


filteredTasks.forEach((task) => {
        todoListHTML += `
    <div class="task-container">

        <div class="checkmark js-checkmark-button ${task.Status === "not done" ? "hide-checkmark" : "show-checkmark"}"
             data-task-id="${task.id}">
            <i class="fa-solid fa-circle-check"></i>
        </div>

        <div class="task-name js-task-name-${task.id}">

            <div class="task-information">
                <p class="task-name-text ${task.Status === 'done' ? 'completed-text' : ''}">
                    ${task.text}
                </p>

                <div class="task-details">
                    <span class="task-priority priority-${task.priority || 'medium'}">
                        ${task.priority || 'medium'} priority
                    </span>

                    <span class="task-due-date">
                        ${task.dueDate ? 'Due: ' + task.dueDate : 'No due date'}
                    </span>
                </div>
            </div>

            <div class="task-icons js-task-icons-${task.id}">
                <i class="fa-solid fa-pen-to-square edit-button js-edit-button" data-task-id="${task.id}"></i>
                <i class="fa-solid fa-trash delete-button js-delete-button" data-task-id="${task.id}"></i>
            </div>

        </div>
    </div>
`;
});
    taskListContainer.html(todoListHTML);
    updateProgress();
    updateStatisticsChart(tasks);
    updateCalendar(tasks);
}

// Event delegation for completing tasks

$("#taskList").on('click', '.js-checkmark-button', function() {
    const id = Number($(this).data('task-id'));

    const task = tasks.find((taskItem) => taskItem.id === id);

    if (!task) return;

    task.Status = task.Status === "not done" ? "done" : "not done";

    saveData();
    renderTaskList();
});

// Event for deleting tasks

// Stores the ID of the task selected for deletion
let taskToDelete = null;

// Creates a Bootstrap modal instance
const deleteModal = new bootstrap.Modal(
    document.getElementById('deleteTaskModal')
);

// Opens the confirmation modal when the delete icon is clicked
$("#taskList").on('click', '.js-delete-button', function() {

    // Gets the ID of the selected task
    taskToDelete = Number($(this).data('task-id'));

    // Displays the Bootstrap confirmation modal
    deleteModal.show();
});

// Deletes the selected task after confirmation
$("#confirmDeleteButton").on('click', function() {

    // Checks that a task has been selected
    if (taskToDelete !== null) {

        // Calls the existing delete function
        deleteTask(taskToDelete);

        // Resets the selected task ID
        taskToDelete = null;
    }

    // Closes the confirmation modal
    deleteModal.hide();
});


// Event delegation for editing tasks
// Opens the edit modal when the edit icon is clicked
$("#taskList").on('click', '.js-edit-button', function() {

    // Gets the ID of the selected task
    taskToEdit = Number($(this).data('task-id'));

    // Finds the selected task in the tasks array
    const task = tasks.find((taskItem) => taskItem.id === taskToEdit);

    if (!task) return;

    // Fills the modal with the task's existing information
    $("#editTaskName").val(task.text);
    $("#editTaskPriority").val(task.priority || 'medium');
    $("#editTaskDueDate").val(task.dueDate || '');

    // Opens the Bootstrap modal
    editModal.show();
});

// Event delegation for task filters
$(".task-filters").on('click', '.filter-button', function() {
    currentFilter = $(this).data('filter');

    $(".filter-button").removeClass('active');
    $(this).addClass('active');

    renderTaskList();
});

    //Filters out a task by its unique ID, saves data, and re-renders the UI.
    function deleteTask(id) {
        tasks = tasks.filter((task) => task.id !== id);
        saveData();
        renderTaskList();
    }
    // Event listener for the Add button with input validation checks   
    if (addButton) {
        addButton.click((event) => {
            event.preventDefault();
            const taskText = taskInput.val().trim();

            if (taskText === '') {
                taskInput.addClass('input-error');
                if (errorMessage) errorMessage.text('Task cannot be empty!');
                return;
            }

            if (taskText.length < 3) {
                taskInput.addClass('input-error');
                if (errorMessage) errorMessage.text('Task must be at least 3 characters long!');
                return;
            }

            taskInput.removeClass('input-error');
            if (errorMessage) errorMessage.text('');

            tasks.push({
                id: Date.now(),
                text: taskText,
                Status: 'not done',
                priority: taskPriority.val(),
                dueDate: taskDueDate.val()
            });

            taskInput.val('');
            saveData();
            renderTaskList();
        });
    }

// RANDOM TASK SUGGESTION API
$("#suggestTaskButton").on('click', function() {

    // Display a loading message
    $("#suggestionMessage").text("Finding an idea...");

    // Send an AJAX request to the external API
    $.ajax({
        url: "https://dummyjson.com/todos/random",
        method: "GET",
        crossDomain:true,
        dataType: "json",

        // If the request is successful
        success: function(data) {
            $("#taskInput").val(data.todo)
            $("#suggestionMessage").text("Here is a task idea !");
        },

        // If the request fails
        error: function() {
            $("#suggestionMessage").text(
                "Couldn't find an idea. Please try again!"
            );
        }
    });
});

// Saves the changes made inside the edit modal
$("#saveEditedTask").on('click', function() {

    // Finds the task being edited
    const task = tasks.find((taskItem) => taskItem.id === taskToEdit);

    if (!task) return;

    // Gets the updated task name
    const newTaskText = $("#editTaskName").val().trim();

    // Checks that the task name is valid
    if (newTaskText.length < 3) {
        alert("Task must be at least 3 characters long!");
        return;
    }

    // Updates the task information
    task.text = newTaskText;
    task.priority = $("#editTaskPriority").val();
    task.dueDate = $("#editTaskDueDate").val();

    // Saves the updated tasks to localStorage
    saveData();

    // Updates the task list
    renderTaskList();

    // Resets the selected task ID
    taskToEdit = null;

    // Closes the modal
    editModal.hide();
});

    // Initial render when the page loads    
    renderTaskList();
});



