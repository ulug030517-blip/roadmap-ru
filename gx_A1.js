/*
  Roadmap Dictionary: A1 grammar bank tables and exercises
  --------------------------------------------------------
  Written for this app (not copied from the books).

  tb  grammar bank table: sections split by "##", lines split by "|".
      The first line of each section is its heading.
  x   exercises. Each exercise is a list: the first string is
      "TYPE|instruction" and the next strings are the items.
      Item 1 is the worked example (shown already answered).
      C  choose:   {right*|wrong}   (the right option has a *)
      B  box:      [answer] gaps; "B|instruction|extra,words" adds distractors
      W  write:    [answer|other accepted answer] (hint in brackets)
      O  order:    [the whole correct sentence]
      M  match:    question = reply
*/
window.ROADMAP_GX = window.ROADMAP_GX || {};
window.ROADMAP_GX.A1 = {
"1A": { tb: "+|I'm Aziz.|You're on time. ## −|I'm not late.|You aren't in Class 2. ## ?|Am I late?|Are you a teacher?|Where are you from? ## Short answers|Yes, I am. / No, I'm not.|Yes, you are. / No, you aren't. ## Short forms|I'm = I am|you're = you are|aren't = are not ## Word order|+  subject + be: I'm from Nukus.|?  be + subject: Are you from Nukus?",
  x: [
  ["C|Choose the correct words, a or b.", "{I'm*|I} Aziz.", "{Are you*|You are} a student?", "Yes, {I am*|I'm}.", "{I'm not*|I amn't} late.", "Where {are you*|you are} from?", "{You're*|You} in Class 3."],
  ["B|Complete the conversation with the words in the box.|is", "A: Hello, I['m] Dilnoza.", "B: Hi! [Are] you from Tashkent?", "A: No, I'm [not]. I'm from Nukus.", "B: [Am] I late?", "A: No, you [aren't]. You're on time.", "B: Great! [I'm] Timur."]
  ]},
"1B": { tb: "+|He's a nurse.|She's a doctor.|It's a big city. ## −|He isn't from the UK.|She isn't a teacher.|It isn't small. ## ?|Is he from the UK?|Is she a doctor?|Where's she from? ## Short answers|Yes, he is. / No, he isn't.|Yes, it is. / No, it isn't. ## Short forms|he's = he is|she's = she is|it's = it is|isn't = is not ## Use|he for a man, she for a woman, it for a thing or place",
  x: [
  ["C|Choose the correct words, a or b.", "{He's*|He} a doctor.", "{She*|It} is my teacher.", "{It's*|He's} a small hospital.", "{Is she*|She is} from Spain?", "No, she {isn't*|not}.", "Yes, he {is*|'s}."],
  ["W|Make the sentences negative.", "He's a pilot. → He [isn't|is not] a pilot.", "She's from Canada. → She [isn't|is not] from Canada.", "It's a big school. → It [isn't|is not] a big school.", "Kamola is a nurse. → Kamola [isn't|is not] a nurse.", "The city is old. → The city [isn't|is not] old.", "He's Polish. → He [isn't|is not] Polish."]
  ]},
"1C": { tb: "+|We're office workers.|You're British.|They're nurses. ## −|We aren't late.|You aren't American.|They aren't doctors. ## ?|Are we late?|Are you friends?|Who are they? ## Short answers|Yes, we are. / No, we aren't.|Yes, they are. / No, they aren't. ## Short forms|we're = we are|you're = you are|they're = they are ## Use|you for one person or more than one person|they for people and things",
  x: [
  ["C|Choose the correct words, a or b.", "{They're*|They} my friends.", "{We*|Us} are students.", "{Are they*|They are} from Turkey?", "Yes, {they are*|they're}.", "We {aren't*|isn't} late.", "{Who*|What} are they? — They're my brothers."],
  ["B|Complete the sentences with the words in the box.|is", "Kamila and I [are] in Class 5.", "They [aren't] doctors. They're teachers.", "[We're] from Nukus.", "Are you and Timur friends? — Yes, we [are].", "[They're] my sisters, Ona and Gulnara.", "You [aren't] late. Come in!"]
  ]},
"1D": { x: [
  ["O|Put the words in the correct order to make questions.", "[What's your phone number?]", "[What's your email address?]", "[How do you spell your name?]", "[What's your first name?]", "[Where are you from?]", "[What's your family name?]"],
  ["M|Match the questions with the replies.", "What's your first name? = It's Javlon.", "What's your family name? = It's Karimov.", "How do you spell that? = K-A-R-I-M-O-V.", "What's your phone number? = It's 90 123 45 67.", "What's your email address? = It's javlon@mail.uz.", "Where are you from? = I'm from Nukus."]
  ]},
"2A": { tb: "Possessive adjectives|I → my  ·  you → your|he → his  ·  she → her  ·  it → its|we → our  ·  they → their ## Possessive 's|Aziz's car  (one person)|my parents' house  (more than one: s')|the children's room ## Use|my/your etc. + noun: This is my phone.|'s to say something belongs to a person: Ali's bag ## Not|it's (= it is) ≠ its (possessive)",
  x: [
  ["C|Choose the correct words, a or b.", "This is {my*|I} phone.", "What's {your*|you're} name?", "My dog is black. {Its*|It's} name is Bob.", "Is this {Timur's*|Timur} bag?", "They're my friends. {Their*|There} names are Ali and Ona.", "She's my sister. {Her*|She} name is Ziba."],
  ["W|Complete the sentences with the possessive form of the words in brackets.", "This is [Aziz's] car. (Aziz)", "It's my [mother's] phone. (mother)", "Where is [Ona's] bag? (Ona)", "This is my [parents'] house. (parents)", "That's the [teacher's] desk. (teacher)", "Are these the [children's] books? (children)"]
  ]},
"2B": { tb: "Near (here)|this + singular: this book|these + plural: these books ## Far (there)|that + singular: that car|those + plural: those cars ## Plural nouns|book → books|box → boxes  ·  watch → watches|city → cities|man → men  ·  woman → women  ·  child → children",
  x: [
  ["C|Choose the correct words, a or b.", "{These*|This} books are new.", "{That*|Those} is my car over there.", "Are {those*|that} your keys?", "I've got two {watches*|watchs}.", "There are three {children*|childs} in my family.", "{This*|These} phone is very old."],
  ["W|Write the plural.", "one box → two [boxes]", "one city → two [cities]", "one man → two [men]", "one key → two [keys]", "one woman → two [women]", "one bus → two [buses]"]
  ]},
"2C": { tb: "Question words|What? → things: What's your name?|Who? → people: Who's that?|Where? → places: Where are you from?|How old? → age: How old are you?|How? → How are you? ## Word order|question word + be + subject|Where are they from?|Who is your teacher?",
  x: [
  ["C|Choose the correct words, a or b.", "{What*|Who} is your name?", "{Who*|Where} is your teacher? — Mr Rakhimov.", "{Where*|What} are you from? — Nukus.", "How {old*|years} are you? — I'm 19.", "{How*|What} are you? — I'm fine, thanks.", "{Where*|Who} is the school? — In the city centre."],
  ["O|Put the words in the correct order to make questions.", "[Where are you from?]", "[What is your phone number?]", "[Who is that man?]", "[How old is your brother?]", "[Where is the bank?]", "[What are their names?]"]
  ]},
"2D": { x: [
  ["O|Put the words in the correct order to make questions.", "[How much is this bag?]", "[How much are those books?]", "[Can I pay by card?]", "[Cash or card?]", "[Can I have a bag, please?]", "[Do you have this in blue?]"],
  ["M|Match the questions with the replies.", "How much is this T-shirt? = It's 80,000 sum.", "How much are these pens? = They're 5,000 sum each.", "Cash or card? = Card, please.", "Can I pay by card? = Yes, of course.", "Do you want a bag? = No, thanks.", "Can I help you? = Yes, I'm looking for a jacket."]
  ]},
"3A": { tb: "+|There's a café.  (there is + singular)|There are two shops.  (there are + plural) ## −|There isn't a cinema.|There aren't any parks. ## Use|to say that something exists or is in a place|there's + a/an  ·  there are + some/two/three … ## Short forms|there's = there is",
  x: [
  ["C|Choose the correct words, a or b.", "There {is*|are} a café near my house.", "There {are*|is} three parks in the city.", "There {aren't*|isn't} any shops in my street.", "There {isn't*|aren't} a cinema here.", "There's {a*|some} bank on the corner.", "There are {some*|a} nice restaurants."],
  ["B|Complete the sentences with the words in the box.|is", "[There's] a big market in Nukus.", "There [are] two hotels in the centre.", "There [isn't] a train station in my town.", "There [aren't] any museums in my village.", "There are [some] good cafés here.", "There's [a] park near the school."]
  ]},
"3B": { tb: "?|Is there a bank near here?|Are there any shops? ## Short answers|Yes, there is. / No, there isn't.|Yes, there are. / No, there aren't. ## Use|Is there + a/an + singular noun|Are there + any + plural noun|How many … are there?",
  x: [
  ["C|Choose the correct words, a or b.", "{Is there*|Are there} a hotel near here?", "Are there {any*|a} cafés in this street?", "Is there a park? — Yes, there {is*|are}.", "Are there any shops? — No, there {aren't*|isn't}.", "How many students {are there*|is there}?", "{Is*|Are} there a bus stop near your house?"],
  ["O|Put the words in the correct order to make questions.", "[Is there a bank near here?]", "[Are there any good restaurants?]", "[Is there a pharmacy in this street?]", "[How many rooms are there?]", "[Are there any buses to the airport?]", "[Is there a cinema in your town?]"]
  ]},
"3C": { tb: "Adjective + noun|a big city  ·  an old house|NOT a city big ## be + adjective|The city is big.|The houses are old. ## Use|adjectives don't change for plural: old houses (NOT olds houses)|a/an goes before the adjective: an interesting book",
  x: [
  ["C|Choose the correct words, a or b.", "It's {a big city*|a city big}.", "They're {old houses*|olds houses}.", "This is {an interesting*|a interesting} book.", "The park is {beautiful*|a beautiful}.", "We've got {a new car*|a car new}.", "My street is {quiet*|quiets}."],
  ["O|Put the words in the correct order.", "[It's a small town.]", "[My city is very big.]", "[There's a nice café here.]", "[The museum is very old.]", "[They're expensive shops.]", "[It's an interesting place.]"]
  ]},
"3D": { x: [
  ["O|Put the words in the correct order.", "[Excuse me, where's the bank?]", "[Go straight on.]", "[Turn left at the corner.]", "[It's on the right.]", "[It's next to the hotel.]", "[Is it near here?]"],
  ["M|Match the questions with the replies.", "Excuse me, where's the station? = Go straight on. It's on the left.", "Is it far? = No, it's about five minutes.", "Is there a bank near here? = Yes, there's one next to the market.", "Where's the museum? = It's opposite the park.", "Can you help me? = Sure. Where do you want to go?", "Thank you very much! = You're welcome."]
  ]},
"4A": { tb: "+|I've got a car.|She's got two brothers. ## −|I haven't got a bike.|He hasn't got a car. ## Form|I/you/we/they + have got ('ve got)|he/she/it + has got ('s got) ## Use|for possessions and family|for describing people: She's got long hair.",
  x: [
  ["C|Choose the correct words, a or b.", "I {'ve got*|'s got} a new phone.", "She {'s got*|have got} two sisters.", "We {haven't got*|hasn't got} a car.", "He {hasn't got*|haven't got} a laptop.", "They {'ve got*|has got} a big house.", "My dog {has got*|have got} brown eyes."],
  ["B|Complete the sentences with the words in the box.|have", "I ['ve] got a bike.", "Aziza [has] got long hair.", "We [haven't] got any pets.", "My brother [hasn't] got a job.", "They ['ve] got three children.", "My city [has] got a beautiful park."]
  ]},
"4B": { tb: "?|Have you got a car?|Has she got a brother? ## Short answers|Yes, I have. / No, I haven't.|Yes, she has. / No, she hasn't. ## Word order|Have/Has + subject + got …?|What have you got in your bag?",
  x: [
  ["C|Choose the correct words, a or b.", "{Have*|Has} you got a pen?", "{Has*|Have} he got a car?", "Have they got children? — Yes, they {have*|has}.", "Has she got a bike? — No, she {hasn't*|haven't}.", "What {have*|has} you got in your bag?", "{Has*|Have} your flat got a balcony?"],
  ["O|Put the words in the correct order to make questions.", "[Have you got a brother?]", "[Has she got a car?]", "[Have they got a garden?]", "[What have you got in your bag?]", "[Has your phone got a good camera?]", "[Have we got any milk?]"]
  ]},
"4C": { tb: "+|Sit down.|Open your books. ## −|Don't eat in class.|Don't be late. ## Use|to give instructions and orders|Please makes it polite: Please sit down.",
  x: [
  ["C|Choose the correct words, a or b.", "{Open*|Opens} your books, please.", "{Don't*|Not} be late!", "{Sit*|You sit} down, please.", "{Don't use*|No use} your phone in class.", "{Listen*|Listening} to the teacher.", "Please {close*|to close} the door."],
  ["B|Complete the instructions with the words in the box.|go", "[Turn] off your phones, please.", "[Don't] talk in the exam.", "[Read] the text on page 10.", "[Write] your name here.", "Please [don't] open the window. It's cold.", "[Look] at the picture."]
  ]},
"4D": { x: [
  ["C|Choose the correct time, a or b.", "7:15 → It's {quarter past seven*|quarter to seven}.", "8:30 → It's {half past eight*|half past nine}.", "9:45 → It's {quarter to ten*|quarter past nine}.", "10:00 → It's {ten o'clock*|ten hours}.", "3:20 → It's {twenty past three*|twenty to three}.", "6:50 → It's {ten to seven*|ten past six}."],
  ["M|Match the questions with the replies.", "What time is it? = It's half past two.", "What time is the film? = It's at eight o'clock.", "When does the shop open? = At nine in the morning.", "Excuse me, have you got the time? = Yes, it's quarter to five.", "What time is your class? = It starts at ten.", "Are we late? = No, it's only twenty past one."]
  ]},
"5A": { tb: "+|I work in a bank.|They live in Nukus. ## −|I don't drink coffee.|We don't work at the weekend. ## Form|I/you/we/they + verb|don't = do not + verb ## Use|for habits and things that are always true|for routines: I get up at seven.",
  x: [
  ["C|Choose the correct words, a or b.", "I {live*|lives} in Nukus.", "We {don't*|doesn't} watch TV in the morning.", "They {work*|working} in a hospital.", "You {don't drink*|not drink} tea.", "I {get up*|gets up} at seven.", "My parents {like*|likes} music."],
  ["W|Complete the sentences with the correct form of the verbs in brackets.", "I [play] football at the weekend. (play)", "We [don't eat|do not eat] meat. (not eat)", "They [study] English every day. (study)", "I [don't like|do not like] coffee. (not like)", "You [speak] Russian very well. (speak)", "My friends [go] to the gym. (go)"]
  ]},
"5B": { tb: "?|Do you like tea?|Do they work here?|Where do you live? ## Short answers|Yes, I do. / No, I don't.|Yes, they do. / No, they don't. ## Word order|(question word) + do + subject + verb …?|What do you do at the weekend?",
  x: [
  ["C|Choose the correct words, a or b.", "{Do*|Are} you like music?", "Where {do you live*|you live}?", "Do they work here? — Yes, they {do*|work}.", "Do you drink coffee? — No, I {don't*|not}.", "What {do*|does} you do at the weekend?", "{Do*|Does} we have class today?"],
  ["O|Put the words in the correct order to make questions.", "[Do you like football?]", "[Where do you work?]", "[What do you do in the evening?]", "[Do they speak English?]", "[What time do you get up?]", "[Do you live near here?]"]
  ]},
"5C": { tb: "Frequency adverbs|always 100%  ·  usually  ·  often|sometimes  ·  hardly ever  ·  never 0% ## Word order|before the main verb: I usually get up at seven.|after be: She is always late. ## Questions|How often do you …? — Every day / once a week",
  x: [
  ["C|Choose the correct words, a or b.", "I {always get up*|get up always} at six.", "She {is never*|never is} late.", "We {often go*|go often} to the cinema.", "They {usually have*|have usually} lunch at one.", "{How often*|How much} do you go to the gym?", "He {is sometimes*|sometimes is} tired."],
  ["O|Put the words in the correct order.", "[I usually walk to work.]", "[We never eat meat.]", "[She is always happy.]", "[They often play football.]", "[I sometimes read in bed.]", "[He hardly ever watches TV.]"]
  ]},
"5D": { x: [
  ["O|Put the words in the correct order.", "[Can I have a coffee, please?]", "[I'd like a sandwich, please.]", "[Anything else?]", "[Can I have the bill, please?]", "[What would you like?]", "[A cup of tea, please.]"],
  ["M|Match the questions with the replies.", "What would you like? = A chicken salad, please.", "Anything to drink? = Yes, an orange juice, please.", "Small or large? = Large, please.", "Anything else? = No, thanks. That's all.", "Eat in or take away? = Take away, please.", "That's 35,000 sum. = Here you are."]
  ]},
"6A": { tb: "+|He works in a bank.|She lives in Nukus. ## −|He doesn't drink coffee.|She doesn't work at night. ## Spelling|work → works  ·  watch → watches|study → studies  ·  go → goes  ·  have → has ## Form|he/she/it + verb + -s|doesn't = does not + verb (no -s)",
  x: [
  ["C|Choose the correct words, a or b.", "She {works*|work} in a school.", "He {doesn't*|don't} like tea.", "My father {watches*|watchs} the news.", "Ali {doesn't play*|doesn't plays} tennis.", "She {studies*|studys} at university.", "The shop {opens*|open} at nine."],
  ["W|Complete the sentences with the correct form of the verbs in brackets.", "My sister [lives] in Tashkent. (live)", "He [goes] to work by bus. (go)", "She [doesn't drink|does not drink] coffee. (not drink)", "Timur [has] two brothers. (have)", "My mum [teaches] English. (teach)", "He [doesn't work|does not work] on Sundays. (not work)"]
  ]},
"6B": { tb: "?|Does she like music?|Does he work here?|Where does she live? ## Short answers|Yes, she does. / No, she doesn't.|Yes, he does. / No, he doesn't. ## Word order|(question word) + does + he/she/it + verb (no -s)|What does he do?",
  x: [
  ["C|Choose the correct words, a or b.", "{Does*|Do} she speak English?", "Does he {work*|works} here?", "Where {does*|do} your brother live?", "Does she like cats? — Yes, she {does*|likes}.", "Does it open on Sunday? — No, it {doesn't*|don't}.", "What {does he do*|he does}?"],
  ["O|Put the words in the correct order to make questions.", "[Does she live in Nukus?]", "[What does your father do?]", "[Does he like football?]", "[Where does she work?]", "[What time does the shop open?]", "[Does your sister speak Russian?]"]
  ]},
"6C": { tb: "+|I can swim.|She can speak English. ## −|I can't drive.|He can't cook. ## ?|Can you swim?|What can you do? ## Short answers|Yes, I can. / No, I can't. ## Form|can/can't + verb (no to, no -s)|can't = cannot",
  x: [
  ["C|Choose the correct words, a or b.", "I can {swim*|to swim}.", "She {can*|cans} speak three languages.", "He {can't*|don't can} drive.", "{Can you*|Do you can} play the guitar?", "Can they cook? — Yes, they {can*|do}.", "My son {can read*|can reads} now."],
  ["O|Put the words in the correct order.", "[I can't play tennis.]", "[Can you speak Russian?]", "[She can draw very well.]", "[My brother can't swim.]", "[What can you cook?]", "[We can meet at six.]"]
  ]},
"6D": { x: [
  ["O|Put the words in the correct order to make requests.", "[Can you help me, please?]", "[Can you open the window, please?]", "[Can I use your pen?]", "[Could you speak more slowly?]", "[Can I borrow your book?]", "[Can you say that again, please?]"],
  ["M|Match the requests with the replies.", "Can you help me with this bag? = Sure, no problem.", "Can I use your phone? = Sorry, the battery is dead.", "Can you close the door, please? = Of course.", "Could you repeat that, please? = Yes, it's 4-5-2.", "Can I sit here? = Yes, go ahead.", "Can you speak more slowly? = Oh, sorry. Is this better?"]
  ]},
"7A": { tb: "Question words|What? Where? When? Who? Why?|How? How much? How many? How old? What time? ## Word order|question word + do/does + subject + verb|Where do you live?|question word + be + subject|Who is your teacher?",
  x: [
  ["C|Choose the correct words, a or b.", "{When*|Who} is your birthday? — In May.", "{How many*|How much} brothers have you got?", "{What time*|Where} does the film start? — At eight.", "{Why*|What} are you tired? — Because I work a lot.", "{How much*|How many} is this bag?", "{Where*|When} do you live? — In Nukus."],
  ["B|Complete the questions with the words in the box.|which", "[Where] do you work? — In a hospital.", "[When] do you get up? — At seven.", "[Who] is your best friend? — Zarina.", "[How] do you go to work? — By bus.", "[What] do you have for breakfast? — Eggs and bread.", "[Why] do you study English? — For my job."]
  ]},
"7B": { tb: "+|I was at home.|They were in Tashkent. ## −|He wasn't at school.|We weren't late. ## there was/were|There was a park here.|There were a lot of people. ## Form|I/he/she/it → was  ·  you/we/they → were|wasn't = was not  ·  weren't = were not",
  x: [
  ["C|Choose the correct words, a or b.", "I {was*|were} at home yesterday.", "They {were*|was} in the park.", "She {wasn't*|weren't} at work.", "There {were*|was} a lot of people at the party.", "There {was*|were} a cinema in this street.", "We {weren't*|wasn't} tired."],
  ["B|Complete the sentences with the words in the box.|are", "Yesterday [was] my birthday.", "My parents [were] in Samarkand last week.", "The film [wasn't] very good.", "There [were] ten students in the class.", "We [weren't] at home last night.", "There [was] a big tree in our garden."]
  ]},
"7C": { tb: "?|Were you at home?|Was she happy?|Where were you yesterday?|Was there a café?  ·  Were there any shops? ## Short answers|Yes, I was. / No, I wasn't.|Yes, they were. / No, they weren't.|Yes, there was. / No, there weren't.",
  x: [
  ["C|Choose the correct words, a or b.", "{Were*|Was} you at the party?", "{Was*|Were} it cold yesterday?", "Was she at school? — No, she {wasn't*|weren't}.", "Were they happy? — Yes, they {were*|was}.", "{Was there*|Were there} a café in the station?", "Where {were*|was} you last night?"],
  ["O|Put the words in the correct order to make questions.", "[Were you at home last night?]", "[Was the film good?]", "[Where were you on Saturday?]", "[Was there a lot of food?]", "[Were there any people in the shop?]", "[Who was your first teacher?]"]
  ]},
"7D": { x: [
  ["O|Put the words in the correct order.", "[A return ticket to Tashkent, please.]", "[What time is the next train?]", "[Which platform is it?]", "[How much is a single ticket?]", "[When does it arrive?]", "[Is there a train in the morning?]"],
  ["M|Match the questions with the replies.", "Single or return? = Return, please.", "What time is the next bus? = It's at 10:15.", "Which platform is it? = Platform 3.", "How much is it? = It's 120,000 sum.", "When does it arrive? = At half past four.", "How long does it take? = About two hours."]
  ]},
"8A": { tb: "+|I worked yesterday.|She played tennis. ## −|I didn't work.|They didn't watch TV. ## Spelling|work → worked  ·  live → lived|study → studied  ·  stop → stopped ## Form|verb + -ed for all persons|didn't + verb (no -ed)",
  x: [
  ["C|Choose the correct words, a or b.", "I {watched*|watch} a film last night.", "She {didn't play*|didn't played} football.", "We {studied*|studyed} for the exam.", "They {stopped*|stoped} the car.", "He {lived*|liveed} in Moscow in 2020.", "I {didn't*|wasn't} work yesterday."],
  ["W|Complete the sentences with the past simple of the verbs in brackets.", "I [visited] my grandmother on Sunday. (visit)", "We [walked] to school. (walk)", "She [cooked] dinner for us. (cook)", "They [didn't listen|did not listen] to the teacher. (not listen)", "He [stayed] at home last weekend. (stay)", "I [didn't like|did not like] the film. (not like)"]
  ]},
"8B": { tb: "Irregular verbs|go → went  ·  have → had  ·  get → got|see → saw  ·  eat → ate  ·  buy → bought|make → made  ·  take → took  ·  come → came ## −|I didn't go.  (didn't + infinitive) ## Not|I didn't went. ✗  →  I didn't go. ✓",
  x: [
  ["C|Choose the correct words, a or b.", "We {went*|goed} to the park.", "I {saw*|seed} my friend yesterday.", "She {bought*|buyed} a new dress.", "They {didn't go*|didn't went} to school.", "He {ate*|eated} a big breakfast.", "I {had*|haved} a good time."],
  ["W|Complete the sentences with the past simple of the verbs in brackets.", "I [got] up at seven. (get)", "We [took] a taxi to the airport. (take)", "She [made] a cake. (make)", "They [came] home late. (come)", "He [didn't see|did not see] the film. (not see)", "I [went] to bed at eleven. (go)"]
  ]},
"8C": { tb: "?|Did you go out?|What did you do?|Where did she go? ## Short answers|Yes, I did. / No, I didn't. ## Word order|(question word) + did + subject + verb (infinitive)|Did he call you? NOT Did he called you?",
  x: [
  ["C|Choose the correct words, a or b.", "{Did*|Do} you go out last night?", "What did you {do*|did} at the weekend?", "Did she call you? — Yes, she {did*|called}.", "Did they win? — No, they {didn't*|don't}.", "Where {did you go*|you went} on holiday?", "Did he {buy*|bought} a car?"],
  ["O|Put the words in the correct order to make questions.", "[Did you have a good weekend?]", "[What did you eat for breakfast?]", "[Where did you go yesterday?]", "[Did she like the film?]", "[What time did you get up?]", "[Who did you see at the party?]"]
  ]},
"8D": { x: [
  ["O|Put the words in the correct order.", "[Nice to meet you.]", "[How are you?]", "[How was your weekend?]", "[Have a nice day!]", "[See you tomorrow.]", "[This is my friend, Ali.]"],
  ["M|Match the sentences with the replies.", "Hi, how are you? = I'm fine, thanks. And you?", "This is my sister, Ona. = Nice to meet you, Ona.", "How was your weekend? = It was great, thanks.", "Have a nice day! = Thanks, you too.", "See you tomorrow! = Yes, see you!", "Good morning! = Good morning! How are you today?"]
  ]},
"9A": { tb: "Subject → object|I → me  ·  you → you|he → him  ·  she → her  ·  it → it|we → us  ·  they → them ## Use|after a verb: I like him.|after a preposition: Come with us.",
  x: [
  ["C|Choose the correct words, a or b.", "I love {her*|she}.", "Can you help {me*|I}?", "This is for {you*|your}.", "Come with {us*|we}!", "I don't know {them*|they}.", "My brother is funny. I like {him*|he}."],
  ["B|Complete the sentences with the words in the box.|they", "Where's Aziza? I can't see [her].", "These are my parents. I call [them] every day.", "My phone is old. I want to sell [it].", "We're at home. Visit [us] tomorrow!", "Timur is my friend. I play football with [him].", "Is this coffee for [me]? Thank you!"]
  ]},
"9B": { tb: "+|I like reading.|She loves cooking.|They hate getting up early. ## −|I don't enjoy running. ## Form|like / love / enjoy / hate + verb-ing|don't mind + -ing ## Spelling|read → reading  ·  dance → dancing|swim → swimming  ·  run → running",
  x: [
  ["C|Choose the correct words, a or b.", "I like {reading*|read}.", "She loves {cooking*|cook}.", "We enjoy {playing*|to playing} football.", "He hates {getting*|get} up early.", "Do you like {swimming*|swiming}?", "They don't enjoy {dancing*|danceing}."],
  ["W|Complete the sentences with the -ing form of the verbs in brackets.", "I love [watching] films. (watch)", "She enjoys [running] in the park. (run)", "We hate [doing] homework. (do)", "Do you like [travelling|traveling]? (travel)", "He doesn't like [shopping]. (shop)", "My mum loves [making] cakes. (make)"]
  ]},
"9C": { tb: "Why? → asks for a reason|Why do you study English?|because → gives the reason|Because I want a good job. ## Use|because joins two parts of a sentence:|I'm tired because I worked a lot.",
  x: [
  ["C|Choose the correct words, a or b.", "{Why*|What} are you happy? — Because it's my birthday.", "I'm hungry {because*|why} I didn't have breakfast.", "{Why*|Because} do you like this café?", "She's late {because*|so because} the bus was slow.", "{Why*|Who} did you call him? — Because I needed help.", "I study English {because*|why} I want to travel."],
  ["B|Complete the sentences with the words in the box.|and", "[Why] are you tired?", "I'm tired [because] I didn't sleep.", "[Why] did you go to Tashkent?", "[Because] I wanted to see my aunt.", "He's at home [because] he's ill.", "[Why] don't you like coffee?"]
  ]},
"9D": { x: [
  ["O|Put the words in the correct order.", "[Let's go to the cinema.]", "[Why don't we have a picnic?]", "[That's a good idea!]", "[What about going swimming?]", "[I'm not sure about that.]", "[Shall we meet at six?]"],
  ["M|Match the suggestions with the replies.", "Let's go to the park. = Good idea! It's a nice day.", "Why don't we watch a film? = OK. Which film?", "What about pizza for dinner? = Mmm, I'm not sure. I had pizza yesterday.", "Shall we meet at seven? = Yes, that's fine.", "Let's take a taxi. = No, let's walk. It isn't far.", "How about a coffee? = Great, I'd love one."]
  ]},
"10A": { tb: "+|I'd like a coffee.|I'd love to visit London. ## ?|Would you like a tea?|Would you like to come? ## Short answers|Yes, please. / Yes, I'd love to.|No, thanks. ## Form|would like + noun|would like / love + to + verb|'d = would",
  x: [
  ["C|Choose the correct words, a or b.", "I'd like {to visit*|visiting} Paris.", "{Would you like*|Do you like} a cup of tea? — Yes, please.", "She'd love {to learn*|learn} French.", "I'd {like*|likes} a sandwich, please.", "Would you like to come? — Yes, I'd {love to*|love}.", "We'd like {to go*|go} to the beach."],
  ["W|Complete the sentences with would like / 'd like and the verbs in brackets.", "[I'd like to travel|I would like to travel] to Japan. (I / travel)", "[She'd like to be|She would like to be] a doctor. (she / be)", "[Would you like to come] to my party? (you / come)", "[We'd like to buy|We would like to buy] a new car. (we / buy)", "[They'd like to live|They would like to live] by the sea. (they / live)", "[Would you like to have] dinner with us? (you / have)"]
  ]},
"10B": { tb: "+|I'm going to study tonight.|She's going to buy a car. ## −|I'm not going to work tomorrow.|They aren't going to come. ## Form|am/is/are + going to + verb ## Use|for plans and intentions: Next year I'm going to learn to drive.",
  x: [
  ["C|Choose the correct words, a or b.", "I'm going {to watch*|watch} a film tonight.", "She {is going*|going} to visit her aunt.", "We {aren't*|isn't} going to buy a car.", "They're going to {play*|playing} football.", "He {'s going to*|go to} cook dinner.", "I'm {not going*|don't going} to work tomorrow."],
  ["W|Complete the sentences with be going to and the verbs in brackets.", "I ['m going to study|am going to study] tonight. (study)", "We ['re going to visit|are going to visit] Samarkand. (visit)", "She ['s going to start|is going to start] a new job. (start)", "They [aren't going to come|are not going to come] today. (not come)", "He ['s going to buy|is going to buy] a bike. (buy)", "I ['m not going to eat|am not going to eat] meat. (not eat)"]
  ]},
"10C": { tb: "?|Are you going to travel?|Is she going to come?|What are you going to do? ## Short answers|Yes, I am. / No, I'm not.|Yes, she is. / No, she isn't. ## Word order|(question word) + am/is/are + subject + going to + verb",
  x: [
  ["C|Choose the correct words, a or b.", "{Are you going*|You are going} to come?", "What {are you going to do*|you are going to do} tonight?", "Is she going to study? — Yes, she {is*|does}.", "Are they going to stay? — No, they {aren't*|don't}.", "{Is*|Are} he going to buy a car?", "Where {are*|is} you going to stay?"],
  ["O|Put the words in the correct order to make questions.", "[Are you going to visit your parents?]", "[What are you going to do this weekend?]", "[Is she going to come to the party?]", "[Where are they going to live?]", "[When are you going to start?]", "[Is he going to cook dinner?]"]
  ]},
"10D": { x: [
  ["O|Put the words in the correct order.", "[Would you like to come to my party?]", "[I'd love to, thanks!]", "[Are you free on Saturday?]", "[Sorry, I'm busy that day.]", "[What time does it start?]", "[Maybe another time.]"],
  ["M|Match the invitations with the replies.", "Would you like to come to dinner? = Thanks, I'd love to.", "Are you free on Friday? = Yes, I am. Why?", "Do you want to see a film tonight? = Sorry, I can't. I've got an exam tomorrow.", "Would you like to join us? = That's very kind. Thank you.", "What time is the party? = It starts at seven.", "Can you come on Sunday? = Maybe. I'll call you later."]
  ]}
};
