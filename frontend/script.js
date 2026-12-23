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
    const weakArray = weakTopics.split(",").map(topic=>topic.trim());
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
    const topicArray = studyData.topics.split(",").map(topic => topic.trim());
    const hoursPerTopic = studyData.dailyHours/topicArray.length
    const fullHours = Math.floor(hoursPerTopic);

    const decimalPart = hoursPerTopic % 1;

    const minutes = Math.round(decimalPart * 60);   
    

    
    const formattedTopics = topicArray.join(", ");

    const conceptHours=studyData.dailyHours*0.5;
    const practiceHours=studyData.dailyHours*0.25;
    const revisionHours=studyData.dailyHours*0.25;
    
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
    if (difference<0){
        studyPlan.textContent="Your Exam Date has been passed";
    }else{
        studyPlan.innerHTML=`
        <h3>Subject:${studyData.subject}</h3>
        <p>Daily Study Hours: ${studyData.dailyHours}</p>
        <p>Concepts: ${conceptHours} Hours</p>
        <p>Practice: ${practiceHours} Hours</p>
        <p>Revision: ${revisionHours} Hours</p>
        <p>Level: ${studyData.level}</p>
        <p>Exam Date: ${studyData.examdate}</p>
        <p>Remaining Days: ${studyData.differencee}</p>
        <p>Weak Topic: ${studyData.weakTopics}</p>
        `;
        
        if(studyData.level=="Beginner"){
            studyPlan.innerHTML+=`<p>Focus on understanding the basics first!</p>`
        }else if(studyData.level=="Intermediate"){
            studyPlan.innerHTML+=`<p>Focus on concepts and solve coding problems daily!</p>`
        }else{
            studyPlan.innerHTML+=`<p>Focus on challenging problems and mock tests!</p>`;
        }
        if(difference>30){
            studyPlan.innerHTML+=`<p class="prep prep-green">You have enough time to prepare!</p>`;
        }else if(difference>15){
            studyPlan.innerHTML+=`<p class="prep prep-orange">Yes lets prepare</p>`;
        }else if(difference<=15 && difference>5){
            studyPlan.innerHTML+=`<p class="prep prep-orange">yes we can practice imp questions</p>`;
        }else{
            studyPlan.innerHTML+=`<p class="prep prep-red">Focus more on revision!</p>`;
        }
        if(studyData.weakTopics!==""){
            studyPlan.innerHTML+=`<p>Give extra time to your weak topics and practice related questions daily!</p>`
        }
        
    }

    studyPlan.innerHTML +=`<h3>topics/syllabus</h3>`
    studyPlan.innerHTML += `<ul>`;
    topicArray.forEach(topic => {
        const isWeak = weakArray.includes(topic)
        
        let totalTopicHours;
        if (isWeak===true){
            let extraTime= hoursPerTopic*0.5
            totalTopicHours = hoursPerTopic + extraTime
            console.log("This is a weak topic");
            
        }else{
            totalTopicHours = hoursPerTopic
            console.log("This is a strong topic");
            
        }
        let fullHours = Math.floor(totalTopicHours);
        let decimalPart = totalTopicHours % 1;
        let minutes = Math.round(decimalPart * 60);
        
        console.log(`${fullHours} Hours ${minutes} Minutes`);
        studyPlan.innerHTML+=`<li>${topic}: ${fullHours} Hours ${minutes} Minutes</li>`
    });
    studyPlan.innerHTML += `</ul>`;
    

    alert("Your study plan will be generated soon!")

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


    
