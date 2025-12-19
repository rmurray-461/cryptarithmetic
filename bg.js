const wordlist = ["ABOUT","ABSTAIN","AGAIN","ANT","ANTS","AVERT","AVID","AVOID","BAT","BATTLE","BATTLES","BELL","BLUE","BOIL","BOXES","BUYS","CAT","CATS","CLEAR","CLIENT","COFFEE","COIN","CORE","CORES","CUBE","CUBES","DAILY","DAWN","DAY","DESK","DILL","DONE","DRAGON","DRAGONS","DUTY","EEL","EGG","EGGS","EIGHT","ERA","EXTRA","FIVE","FLY","FLYER","FOUR","FURY","GAIN","GHOST","GOAT","GREEN","HALTS","HAND","HAZARD","HILL","HILLS","HULL","HULLS","IDEA","IDEAL","IDEAS","JOKE","JUST","KING","LONG","MONEY","MORE","NINE","NOISE","ONE","OUTER","OVER","PLIER","QUEEN","RED","RUNS","SEND","SERVE","SEVEN","SIX","TEN","THREE","TRIAL","TWO","UNDER","VEIN","VIOLIN","WATER","WATERS","YES","ZERO","ZOO"];

var bad_eqs = [];

function* permutations(letters){
  var c = Array(10).fill(0), i = 1, k, p;
  yield letters.slice();
  while (i < 10) {
    if (c[i] < i) {
      k = i % 2 && c[i];
      p = letters[i];
      letters[i] = letters[k];
      letters[k] = p;
      c[i]++;
      i = 1;
      yield letters.slice();
    } else {
      c[i] = 0;
      i++;
    }
  }
}

function new_problem(list){
  let answer;

  // Generate problem by choosing words from list
  let words = list.slice(0,3);
  
  let eq = words[0] + "+" + words[1] + "=" + words[2];
  console.log(eq);

  // If equation known to not be possible, try again.
  if(bad_eqs.includes(eq)){
    return null;
  }

  // If summands too large or too short, try again.
  if(words[0].length > words[2].length || words[1].length > words[2].length || (words[0].length < words[2].length - 1 && words[1].length < words[2].length - 1)){
    bad_eqs.push(eq);
    return null;
  }
    
  // Obtain Letters
  let letters = [];
  for(let i in words){
    for(let j in words[i]){
      if(!letters.includes(words[i][j])){
        letters.push(words[i][j]);
      }
    }
  }
  
  // If more than ten letters, try again.
  if(letters.length > 10){
    bad_eqs.push(eq);
    return null;
  }
  
  // Check every number permutation for solutions  
  let solutions = [];
  for(var perm of permutations(letters)){
    if(words.map(w => w[0] == letters[0]).reduce((a,b) => (a || b))){ // The first digit shall not be zero
      continue;
    }
    let eqt = eq.replace(/[A-Z]/g, x => letters.indexOf(x)).split("=");
    // Check equation
    if(eqt[0].split("+").reduce((a,b) => (+a) + (+b)) == +eqt[1]){
      console.log(eqt.join("="));
      answer = eqt.join("=");
      if(!solutions.includes(eqt.join("="))){
        solutions.push(eqt.join("="));
        if(solutions.length > 1){
          bad_eqs.push(eq);
          return null;
        }
      }
    }
  }
  
  // If there is not exactly one solution, try again.
  console.log(solutions);
  if(solutions.length != 1){
    bad_eqs.push(eq);
    return null;
  }

  // Put solution in answer key
  answer = solutions[0];

  // Format problem
  let out = "<div class=\"problem\">";
  out += words[0] + "<br>";
  out += "<u>+" + " ".repeat(Math.max(0,words[2].length - words[1].length - 1)) + words[1] + "<br></u>";
  out += " " + words[2] + "</div>";
  
  answer_key += answer;
  return out;
}

self.onmessage = (e) => {
  console.log("Worker: Generating problem...");
  answer_key = e.data[0];
  let problem;
  do{
    for (let i = wordlist.length-1; i > 0; i--) { // Shuffle word list
      let r = Math.floor(Math.random() * i);
      let p = wordlist[i];
      wordlist[i] = wordlist[r];
      wordlist[r] = p;
    }
    problem = new_problem(wordlist);
  } while(problem == null);
  console.log("Worker: Problem generated");
  postMessage([problem, answer_key]);
}
