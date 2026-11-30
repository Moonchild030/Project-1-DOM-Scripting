// Stores the currently displayed calendar month
let calendarDate = new Date();

// Stores the currently selected date
let selectedDate = null;
let calendarTasks = [];

// Names of the months
const calendarMonths = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];

// Names of the weekdays
const calendarWeekdays = [
    "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"
];

// Updates the calendar with the latest task list
function updateCalendar(tasks) {
    calendarTasks = tasks;
    renderCalendar();
}
// Displays active tasks for the selected calendar date
function showTasksForDate(dateString) {
    // Find active tasks with the selected due date
    const tasksForDate = calendarTasks.filter(function(task) {
        return task.dueDate === dateString && task.Status !== "done";
    });

    // Clear the previous task display
    $("#calendarTasks").empty();

    // Show a message if there are no active tasks
    if (tasksForDate.length === 0) {
        $("#calendarTasks").text("No active tasks for this date.");
        return;
    }

    // Display each matching task
    tasksForDate.forEach(function(task) {
        const taskElement = $("<p></p>").text(task.text);
        $("#calendarTasks").append(taskElement);
    });
}

function showOverdueTasks(){
    const todaysDate = new Date();
    todaysDate.setHours(0,0,0,0);
    
    const overdueTasks = calendarTasks.filter(function(task){
    return task.dueDate && 
        new Date(task.dueDate) < todaysDate && 
        task.Status != "done"
})
    $("#overdueTasks").empty()
    if (overdueTasks.length > 0 ){
   $.each(overdueTasks,function(task){
    $("#overdueTasks").append(`<p style = "color:red">! ${overdueTasks[task].text}</p>`)
   }) 
 } else {
    $("#overdueTasks").append("<p> No overdue tasks.</p>")
 }
}

// Generates the calendar for the currently displayed month
function renderCalendar() {

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    // Gets the first weekday of the month
    const firstDay = new Date(year, month, 1).getDay();

    // Gets the number of days in the month
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Converts Sunday-based numbering to Monday-based numbering
    const startingDay = (firstDay + 6) % 7;

    // Displays the current month and year
    $("#calendarMonth").text(
        calendarMonths[month] + " " + year
    );

    let calendarHTML = "";

    // Adds weekday headings
    calendarWeekdays.forEach(function(day) {
        calendarHTML += `
            <div class="calendar-day calendar-weekday">
                ${day}
            </div>
        `;
    });
    // Adds empty spaces before the first day of the month
    for (let space = 0; space < startingDay; space++) {
        calendarHTML += `<div class="calendar-empty"></div>`;
}

    for (let day = 1; day <= daysInMonth; day++) {

    // Creates a date in YYYY-MM-DD format
    const dateString =
        year + "-" +
        String(month + 1).padStart(2, "0") + "-" +
        String(day).padStart(2, "0");

    // Checks whether any task has this due date
    const hasTasks = calendarTasks.some(function(task) {
        return task.dueDate === dateString && task.Status !== "done";
    });

    // Highlights dates that contain tasks
    const taskClass = hasTasks ? "has-tasks" : "";

    calendarHTML += `
        <button type="button"
                class="calendar-day calendar-date ${taskClass}"
                data-date="${dateString}">
            ${day}
        </button>
    `;
}

// Displays the generated calendar
$("#calendarGrid").html(calendarHTML);
showOverdueTasks();
}

$(document).ready(function() {
     renderCalendar();

    // Show the previous month
    $("#prevMonth").on("click", function() {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    });

    // Show the next month
    $("#nextMonth").on("click", function() {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    });

    // Select a calendar date and display its tasks
    $("#calendarGrid").on("click", ".calendar-date", function() {

        selectedDate = $(this).data("date");

        // Highlight the selected date
        $(".calendar-date").removeClass("selected-date");
        $(this).addClass("selected-date");

        // Display tasks for that date
        showTasksForDate(selectedDate);
    });

});