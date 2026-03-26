let tasks = JSON.parse(localStorage.getItem("tasks")) || []

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks))
}

/* ===== ADD TASK (Dashboard — today's date) ===== */
function addTask() {
  let date = new Date().toISOString().split("T")[0]
  let start = document.getElementById("startTime").value
  let end   = document.getElementById("endTime").value
  let name  = document.getElementById("taskName").value.trim()

  if (name === "") {
    alert("Please enter a task name.")
    return
  }

  tasks.push({ date, start, end, name, done: false })
  saveTasks()
  renderTasks()

  document.getElementById("taskName").value = ""
  document.getElementById("startTime").value = ""
  document.getElementById("endTime").value = ""
}

/* ===== RENDER TODAY'S TASKS ===== */
function renderTasks() {
  let taskList = document.getElementById("taskList")
  if (!taskList) return

  taskList.innerHTML = ""

  let today = new Date().toISOString().split("T")[0]
  let todayTasks = tasks.filter(t => t.date === today)

  let empty = document.getElementById("emptyState")
  if (empty) empty.style.display = todayTasks.length === 0 ? "flex" : "none"

  // We need global indices for toggle/delete — build a map
  todayTasks.forEach((task) => {
    let globalIndex = tasks.indexOf(task)
    let row = document.createElement("tr")
    if (task.done) row.classList.add("done-row")

    row.innerHTML = `
      <td>${task.start || "—"}</td>
      <td>${task.end   || "—"}</td>
      <td class="task-name-cell ${task.done ? 'done-text' : ''}">${task.name}</td>
      <td>
        <label class="checkbox-wrap">
          <input type="checkbox" ${task.done ? "checked" : ""}
            onchange="toggleTask(${globalIndex})">
          <span class="checkmark"></span>
        </label>
      </td>
      <td>
        <button class="btn-delete" onclick="deleteTask(${globalIndex})">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </td>
    `
    taskList.appendChild(row)
  })

  updateProgress(todayTasks)
}

/* ===== TOGGLE + DELETE ===== */
function toggleTask(index) {
  tasks[index].done = !tasks[index].done
  saveTasks()
  renderTasks()
  if (typeof renderCalendar === "function") renderCalendar()
  if (typeof renderCalendarTasks === "function") renderCalendarTasks()
  if (typeof renderWeekly === "function") renderWeekly()
}

function deleteTask(index) {
  tasks.splice(index, 1)
  saveTasks()
  renderTasks()
  if (typeof renderCalendar === "function") renderCalendar()
  if (typeof renderCalendarTasks === "function") renderCalendarTasks()
  if (typeof renderWeekly === "function") renderWeekly()
}

/* ===== PROGRESS ===== */
function updateProgress(todayTasks) {
  let bar   = document.getElementById("progressFill")
  let text  = document.getElementById("progressText")
  let count = document.getElementById("progressCount")

  if (!bar || !text) return

  let total     = todayTasks.length
  let completed = todayTasks.filter(t => t.done).length
  let percent   = total === 0 ? 0 : Math.round((completed / total) * 100)

  bar.style.width = percent + "%"
  text.innerText  = percent + "% completed"
  if (count) count.innerText = `${completed} / ${total} tasks`
}

/* ===== CALENDAR ===== */
let currentMonth = new Date()
let selectedDate = null

function renderCalendar() {
  let grid = document.getElementById("calendarGrid")
  if (!grid) return

  let year  = currentMonth.getFullYear()
  let month = currentMonth.getMonth()

  let firstDay    = new Date(year, month, 1).getDay()
  let daysInMonth = new Date(year, month + 1, 0).getDate()
  let todayStr    = new Date().toISOString().split("T")[0]

  grid.innerHTML = ""

  document.getElementById("monthYear").innerText =
    currentMonth.toLocaleString("default", { month: "long" }) + " " + year

  // Day headers
  let dayHeaders = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]
  dayHeaders.forEach(d => {
    let h = document.createElement("div")
    h.className = "cal-header-day"
    h.textContent = d
    grid.appendChild(h)
  })

  for (let i = 0; i < firstDay; i++) {
    let blank = document.createElement("div")
    blank.className = "calendar-day calendar-blank"
    grid.appendChild(blank)
  }

  for (let day = 1; day <= daysInMonth; day++) {
    let mm      = String(month + 1).padStart(2, "0")
    let dd      = String(day).padStart(2, "0")
    let dateKey = `${year}-${mm}-${dd}`

    let div = document.createElement("div")
    div.className = "calendar-day"
    if (dateKey === todayStr) div.classList.add("today")
    if (dateKey === selectedDate) div.classList.add("selected-day")

    let dayTasks = tasks.filter(t => t.date === dateKey)

    div.innerHTML = `<strong>${day}</strong>`

    if (dayTasks.length > 0) {
      let dot = document.createElement("div")
      dot.className = "task-dot"
      let done = dayTasks.filter(t => t.done).length
      dot.title = `${done}/${dayTasks.length} done`
      div.appendChild(dot)
    }

    div.onclick = () => selectDate(dateKey)
    grid.appendChild(div)
  }
}

function selectDate(dateKey) {
  selectedDate = dateKey

  let el = document.getElementById("selectedDateTitle")
  if (el) {
    let d = new Date(dateKey + "T00:00:00")
    el.innerText = "Tasks for " + d.toLocaleDateString("en-US",
      { weekday: "long", month: "long", day: "numeric" })
  }

  renderCalendarTasks()
  renderCalendar() // re-render to show selected highlight
}

/* ===== ADD TASK FROM CALENDAR ===== */
function addCalendarTask() {
  if (!selectedDate) {
    alert("Please select a date on the calendar first.")
    return
  }

  let start = document.getElementById("calStartTime").value
  let end   = document.getElementById("calEndTime").value
  let name  = document.getElementById("calTaskName").value.trim()

  if (name === "") {
    alert("Please enter a task name.")
    return
  }

  tasks.push({ date: selectedDate, start, end, name, done: false })
  saveTasks()
  renderCalendarTasks()
  renderCalendar()

  document.getElementById("calTaskName").value = ""
  document.getElementById("calStartTime").value = ""
  document.getElementById("calEndTime").value = ""
}

/* ===== RENDER TASKS FOR SELECTED DATE ===== */
function renderCalendarTasks() {
  let list = document.getElementById("calendarTaskList")
  if (!list) return

  list.innerHTML = ""

  if (!selectedDate) return

  let dayTasks = tasks.filter(t => t.date === selectedDate)

  let emptyEl = document.getElementById("calEmptyState")
  if (emptyEl) emptyEl.style.display = dayTasks.length === 0 ? "flex" : "none"

  dayTasks.forEach((task) => {
    let globalIndex = tasks.indexOf(task)
    let row = document.createElement("tr")
    if (task.done) row.classList.add("done-row")

    row.innerHTML = `
      <td>${task.start || "—"}</td>
      <td>${task.end   || "—"}</td>
      <td class="task-name-cell ${task.done ? 'done-text' : ''}">${task.name}</td>
      <td>
        <label class="checkbox-wrap">
          <input type="checkbox" ${task.done ? "checked" : ""}
            onchange="toggleTask(${globalIndex})">
          <span class="checkmark"></span>
        </label>
      </td>
      <td>
        <button class="btn-delete" onclick="deleteTask(${globalIndex})">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </td>
    `
    list.appendChild(row)
  })
}

/* ===== MONTH NAV ===== */
function prevMonth() {
  currentMonth.setMonth(currentMonth.getMonth() - 1)
  renderCalendar()
}

function nextMonth() {
  currentMonth.setMonth(currentMonth.getMonth() + 1)
  renderCalendar()
}

/* ===== WEEKLY VIEW ===== */
function renderWeekly() {
  let container = document.getElementById("weeklyGrid")
  if (!container) return

  container.innerHTML = ""

  let today = new Date()
  let startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() - today.getDay())

  let timeSlots = [
    "06:00","07:00","08:00","09:00","10:00","11:00",
    "12:00","13:00","14:00","15:00","16:00","17:00",
    "18:00","19:00","20:00","21:00","22:00"
  ]

  let days = []
  for (let i = 0; i < 7; i++) {
    let d = new Date(startOfWeek)
    d.setDate(startOfWeek.getDate() + i)
    days.push(d)
  }

  // Build table
  let table = document.createElement("table")
  table.className = "weekly-table"

  // Header row
  let thead = document.createElement("thead")
  let headerRow = document.createElement("tr")
  let timeTh = document.createElement("th")
  timeTh.textContent = "Time"
  timeTh.className = "time-col-header"
  headerRow.appendChild(timeTh)

  let todayStr = new Date().toISOString().split("T")[0]

  days.forEach(d => {
    let th = document.createElement("th")
    let dateStr = d.toISOString().split("T")[0]
    let dayName = d.toLocaleDateString("en-US", { weekday: "short" })
    let dayNum  = d.getDate()
    th.innerHTML = `<span class="wk-day-name">${dayName}</span><span class="wk-day-num ${dateStr === todayStr ? 'wk-today' : ''}">${dayNum}</span>`
    headerRow.appendChild(th)
  })

  thead.appendChild(headerRow)
  table.appendChild(thead)

  // Body rows
  let tbody = document.createElement("tbody")

  timeSlots.forEach(slot => {
    let row = document.createElement("tr")
    let timeTd = document.createElement("td")
    timeTd.className = "time-cell"
    timeTd.textContent = slot
    row.appendChild(timeTd)

    days.forEach(d => {
      let dateStr = d.toISOString().split("T")[0]
      let td = document.createElement("td")
      td.className = "week-cell"
      if (dateStr === todayStr) td.classList.add("today-col")

      let slotHour = parseInt(slot.split(":")[0])
      let cellTasks = tasks.filter(t => {
        if (t.date !== dateStr) return false
        if (!t.start) return false
        let tHour = parseInt(t.start.split(":")[0])
        return tHour === slotHour
      })

      cellTasks.forEach(task => {
        let chip = document.createElement("div")
        chip.className = "task-chip" + (task.done ? " chip-done" : "")
        chip.title = `${task.start}–${task.end}: ${task.name}`
        chip.textContent = task.name
        td.appendChild(chip)
      })

      row.appendChild(td)
    })

    tbody.appendChild(row)
  })

  table.appendChild(tbody)
  container.appendChild(table)
}

/* ===== WEEKLY — ADD TASK ===== */
function addWeeklyTask() {
  let dateInput  = document.getElementById("wkDate")
  let startInput = document.getElementById("wkStart")
  let endInput   = document.getElementById("wkEnd")
  let nameInput  = document.getElementById("wkName")

  let date  = dateInput ? dateInput.value : ""
  let start = startInput ? startInput.value : ""
  let end   = endInput ? endInput.value : ""
  let name  = nameInput ? nameInput.value.trim() : ""

  if (!date)  { alert("Please select a date."); return }
  if (!name)  { alert("Please enter a task name."); return }

  tasks.push({ date, start, end, name, done: false })
  saveTasks()
  renderWeekly()

  if (nameInput)  nameInput.value  = ""
  if (startInput) startInput.value = ""
  if (endInput)   endInput.value   = ""
}

/* ===== LOAD ===== */
window.onload = function () {
  renderTasks()
  if (typeof renderCalendar === "function") renderCalendar()
  if (typeof renderWeekly === "function") renderWeekly()
}