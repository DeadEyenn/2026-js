const digits = {
  "0": [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,2],[3,0],[3,2],[4,0],[4,1],[4,2]],
  "1": [[0,1],[1,1],[2,1],[3,1],[4,1]],
  "2": [[0,0],[0,1],[0,2],[1,2],[2,0],[2,1],[2,2],[3,0],[4,0],[4,1],[4,2]],
  "3": [[0,0],[0,1],[0,2],[1,2],[2,0],[2,1],[2,2],[3,2],[4,0],[4,1],[4,2]],
  "4": [[0,0],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2],[3,2],[4,2]],
  "5": [[0,0],[0,1],[0,2],[1,0],[2,0],[2,1],[2,2],[3,2],[4,0],[4,1],[4,2]],
  "6": [[0,0],[0,1],[0,2],[1,0],[2,0],[2,1],[2,2],[3,0],[3,2],[4,0],[4,1],[4,2]],
  "7": [[0,0],[0,1],[0,2],[1,2],[2,2],[3,2],[4,2]],
  "8": [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2],[3,0],[3,2],[4,0],[4,1],[4,2]],
  "9": [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2],[3,2],[4,0],[4,1],[4,2]]
};

function setupClock() {
  const clockContainer = document.querySelector('.clock');
  let html = '';
  
  for (let i = 0; i < 4; i++) {
    html = html + "<table>";
    for (let r = 0; r < 5; r++) {
      html = html + "<tr>";
      for (let c = 0; c < 3; c++) {
        html = html + "<td></td>";
      }
      html = html + "</tr>";
    }
    html = html + "</table>";
  }
  
  clockContainer.innerHTML = html;
}

function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  let minutes = now.getMinutes();

  if (hours < 10) {
    hours = "0" + hours;
  }
  if (minutes < 10) {
    minutes = "0" + minutes;
  }

  const timeString = hours + "" + minutes;
  const tables = document.querySelectorAll('table');

  for (let i = 0; i < 4; i++) {
    let digit = timeString[i];
    let pattern = digits[digit];
    let table = tables[i];

    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        let isMarked = false;
        
        for (let k = 0; k < pattern.length; k++) {
          if (pattern[k][0] === r && pattern[k][1] === c) {
            isMarked = true;
          }
        }
        
        let cell = table.rows[r].cells[c];
        
        if (isMarked === true) {
          cell.className = 'marked';
        } else {
          cell.className = '';
        }
      }
    }
  }
}

setupClock();
updateClock();
setInterval(updateClock, 1000);