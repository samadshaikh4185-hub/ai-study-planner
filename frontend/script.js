const button= document.getElementById("generateBtn");
const subjectname = document.getElementById("subject");
const studylevel = document.getElementById("studylevel");
const examdate = document.getElementById("examdate");
const studyhour = document.getElementById("studyhour");
const studyPlan = document.getElementById("studyPlan");
const weak = document.getElementById("weaktopics");
const topics = document.getElementById("topics");
const task = document.getElementById("newTaskInput");
const taskbutton = document.getElementById("addTaskBtn");
const tasklist = document.getElementById("taskList");
const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");
const progressBar = document.getElementById("progressBar");
const studyProgress = document.getElementById("studyProgress");
const emptyMessage = document.getElementById("emptyMessage");
const examCountdown = document.getElementById("examCountdown");
const studyProgressText = document.getElementById("studyProgressText");
const taskSubject = document.getElementById("taskSubject");
let subjectsList = [];
let subjectList = document.getElementById("subjectList")
updateDashboard();



taskbutton.addEventListener("click",async function() {
    const taskValue = task.value.trim();
    if (taskValue === ""){
        alert("Please enter a task");
        return;
    }
    if(taskSubject.value==""){
        alert("Please select a subject");
        return;
    }
    const response = await fetch("http://127.0.0.1:8000/tasks",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
            title:taskValue,
            subject_id: Number(taskSubject.value)
        })
    });
    if (response.ok){
        task.value="";
        await loadTasks();
        console.log("TASK added successfully");
    }else{
        alert("task could not be added");
    }
});


function updateDashboard(){
    const totalTasks = tasklist.querySelectorAll("li").length
    totalCount.textContent = totalTasks;
    if (totalTasks===0){
        emptyMessage.textContent = "No tasks yet. Add your first task!";
    }else{
        emptyMessage.textContent=""
    }
    const completedTask = Array.from(tasklist.querySelectorAll("input[type='checkbox']")).filter(function(checkbox){
        return checkbox.checked;
    }).length
    if (totalTasks===0){
        completedCount.textContent = "No Task Yet!"
    }else{
        completedCount.textContent = `${completedTask} of ${totalTasks} Completed`;
    }
    progressBar.value=completedTask;
    progressBar.max = totalTasks;
    studyProgress.value = completedTask;
    studyProgress.max = totalTasks;
    if (totalTasks===0){
        studyProgressText.textContent = "No Task Yet!"
    }else{
        studyProgressText.textContent = `${completedTask} of ${totalTasks} Completed`;
    }

};

function updateExamCountdown(){
    if (examdate.value ===""){
        examCountdown.textContent = "Select exam date";
        return;
    }
    const today = new Date();
    const exam = new Date(examdate.value);
    const diff = exam.getTime() - today.getTime();
    const days = Math.ceil(diff/(1000 * 60 * 60 * 24));
    if(days<0){
        examCountdown.textContent = "Exam Date Passed";
        return;
    }
    examCountdown.textContent = `${days} Days`;
};

examdate.addEventListener("change", updateExamCountdown);
updateExamCountdown();

tasklist.addEventListener("change",function(){
    updateDashboard();
})

function decodeHTML(text) {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = text;
    return textarea.value;
}


function formatStudyPlan(text) {
    text = decodeHTML(text);

    // Convert headings
    let formattedResponse = text.replace(
        /^## (.*)$/gm,
        "<h2>$1</h2>"
    );

    // Convert bold text
    formattedResponse = formattedResponse.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
    );

    // Convert numbered lists first
    formattedResponse = formattedResponse.replace(
        /^(\d+)\.\s+(.*)$/gm,
        '<li data-list="number">$2</li>'
    );

    // Convert bullet lists
    formattedResponse = formattedResponse.replace(
        /^[-*]\s+(.*)$/gm,
        '<li data-list="bullet">$1</li>'
    );

    // Wrap numbered list items
    formattedResponse = formattedResponse.replace(
        /(<li data-list="number">.*?<\/li>\n?)+/g,
        function(match) {
            return "<ol>" + match.replace(/ data-list="number"/g, "") + "</ol>";
        }
    );

    // Wrap bullet list items
    formattedResponse = formattedResponse.replace(
        /(<li data-list="bullet">.*?<\/li>\n?)+/g,
        function(match) {
            return "<ul>" + match.replace(/ data-list="bullet"/g, "") + "</ul>";
        }
    );

    // Convert remaining non-empty lines into paragraphs
    formattedResponse = formattedResponse.replace(
        /^(?!<h2>|<ul>|<ol>|<li>|<\/ul>|<\/ol>|<p>|<\/p>|$)(.+)$/gm,
        "<p>$1</p>"
    );

    return formattedResponse;
}


button.addEventListener("click", async function(event){
    event.preventDefault();
    console.log("generate button clicked!");
    const value = subjectname.value.trim()
    console.log(value);
    console.log(studylevel.value);
    console.log(examdate.value);
    const hours =(Number(studyhour.value));
    console.log(hours);

    const exam=new Date(examdate.value);
    console.log(exam);

    const today = new Date();
    console.log(today);
    
    const difference = Math.floor((exam - today)/86400000);
    console.log(difference);

    const weakTopics = weak.value;
    
    const topicList=topics.value

    let studyData ={
        subject:value,
        dailyHours:hours,
        level:studylevel.value,
        examdate:examdate.value,
        differencee:difference,
        weakTopics:weakTopics,
        topics:topicList
    }    
    if(value===""){
        alert("Please Enter a Subject Name!")
        return
    }    
    if(examdate.value===""){
        alert("please enter a exam date")
        return
    }
    if(hours<=0 || hours>12){
        alert("Please enter valid study hours between 1 and 12")
        return
    }
    if(studylevel.value===""){
        alert("Please select your level")
        return
    }
    if(difference<0){
        alert("Please select a future exam date")
        return
    }

    const response = await fetch("http://127.0.0.1:8000/subjects",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
            name:value,
            exam_date:examdate.value
        })
    });
    if(response.ok){
        const okResponse = await response.json()
        console.log(okResponse);
        await loadSubjects();
        subjectname.value = "";
        examdate.value = "";
        studyhour.value = "";
        studylevel.value = "";
        weak.value = "";
        topics.value = "";
        
    }else{
        const errorResponse = await response.json();
        alert(errorResponse.detail);
        subjectname.value = "";
        examdate.value = "";
        studyhour.value = "";
        studylevel.value = "";
        weak.value = "";
        topics.value = "";
        return
        
        
    }

    console.log(studyData);
    const responsee = await fetch("http://127.0.0.1:8000/ai/generate-plan",{
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(studyData)

    });
    if(responsee.ok){
        const okkResponse = await responsee.json();
        console.log(okkResponse);
        studyPlan.innerHTML = formatStudyPlan(okkResponse.study_plan); 
    }else{
        const errorResponse = await responsee.json();
        alert(errorResponse.detail);

    }

});


    
async function loadSubjects(){
    const response = await fetch(`http://127.0.0.1:8000/subjects`);
    const data = await response.json();
    subjectsList = data.Subjects;
    taskSubject.innerHTML=""
    const placeholder = document.createElement("option");
    placeholder.textContent = "Select Subject";
    placeholder.value = "";
    taskSubject.appendChild(placeholder)
    data.Subjects.forEach(function(subject){
        const option = document.createElement("option");
        option.textContent = subject.name
        option.value = subject.id
        taskSubject.appendChild(option)
    })
    subjectList.innerHTML="";
    subjectsList.forEach((subject)=>{
        const li = document.createElement("li");
        li.textContent = subject.name;
        const deleteSubject = document.createElement("button");
        deleteSubject.textContent="X";
        li.appendChild(deleteSubject);
        subjectList.appendChild(li);
        deleteSubject.addEventListener("click", async function(){
            const response =  await fetch(`http://127.0.0.1:8000/subjects/${subject.id}`,{
                method: "DELETE"
            });
            if (response.ok){
                await loadSubjects();
                await loadTasks();
                alert(`deleted ${subject.name}`)
            }
            if(!response.ok){
                const data = await response.json();
                alert(data.detail);
            }
        })
    })
    
};

async function loadTasks() {
    const response = await fetch("http://127.0.0.1:8000/tasks");

    const data = await response.json();

    tasklist.innerHTML ="";
    data.tasks.forEach(function(task){
        console.log(task);
        const subject = subjectsList.find((subject)=>{
            return subject.id === task.subject_id;
        })
        console.log(subject.name);
        
        
        const li = document.createElement("li");
        li.dataset.taskId = task.id;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change",async function(){
            const response = await fetch(`http://127.0.0.1:8000/tasks/${task.id}`,{
                method:"PUT",
                headers:{
                    "Content-Type":"application/json"
                },
                body:JSON.stringify({
                    completed:checkbox.checked
                })
            });
            if (response.ok){
                console,log("task updated successfully");
                updateDashboard();
            }else{
                console.log("task update failed")
            }
        });

        const label = document.createElement("label");
        if(subject){
            label.textContent = `${task.title}----${subject.name}`;
        }else{
            label.textContent=`${task.title}----Unknown Subjects`
        }

        const deleteButton = document.createElement("button")
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click",async function(){
            const response = await fetch(`http://127.0.0.1:8000/tasks/${task.id}`,{
                method:"DELETE"
            });
            if (response.ok){
                li.remove();
                updateDashboard();
            }
        });

        li.appendChild(checkbox);
        li.appendChild(label);
        li.appendChild(deleteButton);

        tasklist.appendChild(li);
    });

    updateDashboard();
}
async function initializeApp() {
    await loadSubjects();
    await loadTasks();
}

initializeApp();


    
