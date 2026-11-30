//Stores the pie chart so it can be updated later
let taskChart = null;

//Creates or updates the statistics pie chart
function updateStatisticsChart(tasks){

    //Count completed tasks
    const completedTasks = tasks.filter(function(task){
        return task.Status == "done";
    }).length;

    //Count unfinished tasks
    const activeTasks = tasks.filter(function(task) {
        return task.Status === "not done";
    }).length;


    // Update the statistics numbers in the HTML
    $("#statsTotal").text(tasks.length);
    $("#statsCompleted").text(completedTasks);
    $("#statsActive").text(activeTasks);

    $("#statsHighPriority").text(
        tasks.filter(task => task.priority === "high").length
    );
    // Prepare the chart data
    const chartData = {
        labels: ["Completed", "Left"],

        datasets: [{
            data: [completedTasks, activeTasks],

            // Pink colours for the chart
            backgroundColor: ["#e8a1b5", "#fce4ec"],

            borderColor: "#ffffff",
            borderWidth: 3
        }]
    };


    // Update the existing chart if it has already been created
    if (taskChart) {
        taskChart.data = chartData;
        taskChart.update();

    } else {

        // Create the chart for the first time
        taskChart = new Chart(
            document.getElementById("taskChart"),
            {
                type: "pie",
                data: chartData,

                options: {
                    responsive: true,

                    plugins: {
                        legend: {
                            position: "bottom",
                            labels: {
                                color: "#c47d96",
                                font: {
                                    family: "Jua",
                                    size: 14,
                                    weight: "bold"
                                }
                             }
                         }
}}
                    }
        );
    }
}





































