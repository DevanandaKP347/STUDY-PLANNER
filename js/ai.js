function generatePlan(){

let input = document.getElementById("aiInput").value

if(!input){
alert("Enter tasks first")
return
}

// Convert to array
let tasks = input.split("\n").filter(t => t.trim() !== "")

// Smart logic
let priorityKeywords = ["exam", "assignment", "revision", "test"]

tasks.sort((a,b)=>{
let aScore = priorityKeywords.some(k => a.toLowerCase().includes(k)) ? 1 : 0
let bScore = priorityKeywords.some(k => b.toLowerCase().includes(k)) ? 1 : 0

// priority first
if(aScore !== bScore){
return bScore - aScore
}

// then shorter tasks first
return a.length - b.length
})

let outputDiv = document.getElementById("aiOutput")

outputDiv.innerHTML = "<h3>Optimized Study Plan:</h3>"

tasks.forEach((task,i)=>{
let p = document.createElement("p")
p.innerText = `${i+1}. ${task}`
outputDiv.appendChild(p)
})

}