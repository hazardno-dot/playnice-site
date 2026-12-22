const entries = [
  {
    "sr": "Bela majica, plavi šorts i patike. Ako iza vas postoji more, odlično. Ako je parking, malo mašte.",
    "en": "A white T-shirt, blue shorts and sneakers. If there is a sea behind you, perfect. If there is a car park, use your imagination."
  },
  {
    "sr": "Polo, farmerke i lagane patike. Opušteno i čisto. Ne mora svaki parfem da dobije kostim od tri dela da bi imao dostojanstvo.",
    "en": "A polo, jeans and light sneakers. Relaxed and clean. Not every fragrance needs a three-piece suit to preserve its dignity."
  },
  {
    "sr": "Svetlosivu majicu, košulju preko i bele patike. Čisto i hladno. Snow bez potrebe da izgledate kao skijaški instruktor.",
    "en": "A light grey T-shirt, an overshirt and white sneakers. Clean and cool. Snow without looking like a ski instructor."
  },
  {
    "sr": "Bela košulja ili fina majica, bež pantalone i lagani sako. Sveže gore, toplije dole — bukvalno parfem preveden na garderobu.",
    "en": "A white shirt or fine T-shirt, beige trousers and a light blazer. Fresh on top, warmer underneath — basically the fragrance translated into clothes."
  },
  {
    "sr": "Mekan džemper, kaput i tamne pantalone. Ako uz to neko kuva kafu ili vino, možete slobodno prestati da pokušavate — atmosfera je rešena.",
    "en": "A soft sweater, coat and dark trousers. If someone is making coffee or mulled wine nearby, stop trying — the atmosphere is already complete."
  },
  {
    "sr": "Tamnoplavi ili crni sako, košulja bez kravate i dobre cipele. Noćni parfem koji ne želi da budete obezbeđenje ispred kluba.",
    "en": "A navy or black blazer, open-collar shirt and good shoes. A night fragrance that does not want you to look like security outside the club."
  },
  {
    "sr": "Bela majica, lagana jakna i sive pantalone. Sve čisto, hladno i urbano. Ako nosite fluorescentno zelene Crocsice, parfem više ne može da vas spase.",
    "en": "A white T-shirt, light jacket and grey trousers. Clean, cool and urban. If you are wearing fluorescent green Crocs, the fragrance can no longer save you."
  },
  {
    "sr": "Lanenu košulju, chinos i patike. Nešto između koktel-bara i odmora. Bakarna šolja nije obavezna, hvala Bogu.",
    "en": "A linen shirt, chinos and sneakers. Somewhere between cocktail bar and holiday mode. The copper mug is optional, fortunately."
  },
  {
    "sr": "Svetlu haljinu, svilu ili lan. Nešto što se pomera na vazduhu. Jasmin već radi teatralni deo; garderoba neka ne traži glavnu ulogu.",
    "en": "A light dress, silk or linen. Something that moves in the breeze. Jasmine is already handling the theatrical part; your clothes do not need the lead role."
  },
  {
    "sr": "Bela košulja, bež pantalone i dobre sandale ili mokasine. Mediteranska elegancija bez pokušaja da izgledate kao vlasnik jahte koju nemate.",
    "en": "A white shirt, beige trousers and good sandals or loafers. Mediterranean elegance without trying to look like the owner of a yacht you do not own."
  },
  {
    "sr": "Maslinastu, krem ili braon. Dobar pamuk, lan, jednostavne siluete. Ako odeća izgleda prirodno skupo, pogodili ste.",
    "en": "Olive, cream or brown. Good cotton, linen and simple silhouettes. If the clothes look naturally expensive, you understood the assignment."
  },
  {
    "sr": "Crno od glave do pete. Parfem se zove Overdose. Nije trenutak za pastelno žuti kardigan sa patkicama.",
    "en": "Black from head to toe. The fragrance is called Overdose. This is not the moment for a pastel-yellow cardigan covered in little ducks."
  },
  {
    "sr": "Tamni sako, košulja i nešto što izgleda skupo i kada se etiketa ne vidi. To je, usput, čitava poenta dobrog oblačenja.",
    "en": "A dark blazer, shirt and something that looks expensive even when nobody can see the label. That is, incidentally, the entire point of dressing well."
  },
  {
    "sr": "Kašmir, bela košulja ili mekani neutralni tonovi. Čisto, intimno, luksuzno. Kao hotelska posteljina koju ne želite da napustite.",
    "en": "Cashmere, a white shirt or soft neutral tones. Clean, intimate, luxurious. Like hotel bedding you have no intention of leaving."
  },
  {
    "sr": "Moderna majica, lagana jakna i dobre patike. Malo više energije, malo manje formalnosti. Kravata bi ovde izgledala kao roditeljska kontrola.",
    "en": "A modern T-shirt, light jacket and good sneakers. More energy, less formality. A tie would feel like parental controls."
  },
  {
    "sr": "Beli kupaći, velika košulja i naočare za sunce. Ako možete da pronađete Walkman, estetski ste završili zadatak.",
    "en": "White swimwear, an oversized shirt and sunglasses. If you can find a Walkman, aesthetically you have completed the task."
  },
  {
    "sr": "Crna majica, sako i nešto metalno — sat ili jednostavna narukvica. „Cosmic“ ne znači da treba da obučete srebrne pantalone. Molimo vas.",
    "en": "A black T-shirt, blazer and something metallic — a watch or simple bracelet. Cosmic does not mean silver trousers. Please."
  },
  {
    "sr": "Crnu košulju. Ostalo je verovatno privremeno.",
    "en": "A black shirt. Everything else is probably temporary."
  },
  {
    "sr": "Bela košulja, sive ili bež pantalone i minimalne patike. Ako izgledate kao arhitekta koji odbija PowerPoint, vrlo ste blizu.",
    "en": "A white shirt, grey or beige trousers and minimalist sneakers. If you look like an architect who refuses to use PowerPoint, you are very close."
  },
  {
    "sr": "Tamna majica, suede jakna i crne farmerke. Diskretno seksi. Dve reči koje garderoba mnogo češće obeća nego što ispuni.",
    "en": "A dark T-shirt, suede jacket and black jeans. Quietly sexy. Two words clothes promise far more often than they deliver."
  },
  {
    "sr": "Farmerke, bela košulja i nešto zeleno samo ako baš morate. Čaša tonika u ruci je dozvoljena. Sipanje parfema u nju nije.",
    "en": "Jeans, a white shirt and something green only if you absolutely must. A glass of tonic in your hand is allowed. Pouring the fragrance into it is not."
  },
  {
    "sr": "Crnu majicu. Naravno. Nema potrebe da se pretvaramo da ćete uz Sauvage obući laneno odelo iz Firence.",
    "en": "A black T-shirt. Obviously. There is no need to pretend you are wearing a linen suit from Florence with Sauvage."
  },
  {
    "sr": "Kvalitetan sako, majica bez logotipa i dobre pantalone. Hacivat X projektuje dovoljno luksuza; garderoba ne mora da pokazuje račun.",
    "en": "A quality blazer, a logo-free T-shirt and good trousers. Hacivat X already projects enough luxury; your clothes do not need to display the receipt."
  },
  {
    "sr": "Tamnu košulju. Rukavi zavrnuti. Kravata ostaje kod kuće. Ako ste stavili ovaj parfem, oboje znamo da poslovni sastanak nije glavni plan večeri.",
    "en": "A dark shirt. Sleeves rolled up. Tie stays home. If you chose this fragrance, we both know the business meeting is probably not the main event tonight."
  },
  {
    "sr": "Kožna jakna je previše očigledna. Obucite crnu košulju ili dobar tamni kaput i pustite da koža dolazi iz parfema. Kaubojsku kapu ostavite čoveku koji zaista ima konja.",
    "en": "A leather jacket is too obvious. Wear a black shirt or a good dark coat and let the leather come from the fragrance. Leave the cowboy hat to someone who actually owns a horse."
  },
  {
    "sr": "Tamnu košulju, vunene pantalone i dobar kaput ili sako. Al Noor već radi začinsko-kožnu dramu; garderoba neka bude mirna, čista i skupa bez potrebe da pokazuje logo.",
    "en": "A dark shirt, wool trousers and a good coat or blazer. Al Noor already handles the spicy-leather drama; keep the clothes calm, clean and expensive-looking without needing to show the logo."
  },
  {
    "sr": "Tamna košulja, dobra jakna i nešto što izgleda kao da niste birali četrdeset minuta.",
    "en": "Dark shirt, a good jacket and something that looks like it did not take forty minutes to choose."
  },
  {
    "sr": "Bela majica ili lanena košulja, svetle pantalone i patike. Sve ostalo bi mu samo komplikovalo život.",
    "en": "A white T-shirt or linen shirt, light trousers and sneakers. Anything more would only complicate things."
  },
  {
    "sr": "Tamna rolka ili košulja, kaput i ozbiljne cipele. Unseen već nosi konjak, duvan i oud — neka garderoba samo drži tempo.",
    "en": "A dark turtleneck or shirt, a coat and serious shoes. Unseen already brings cognac, tobacco and oud — let the outfit simply keep pace."
  },
  {
    "sr": "Košulja, sako, kaput ili elegantan večernji outfit.",
    "en": "A shirt, blazer, coat or an elegant evening outfit."
  },
  {
    "sr": "Tamna rolka, antilop jakna i dobre farmerke. Parfem se već pobrinuo za začine; ne morate i Vi izgledati kao da vodite restoran.",
    "en": "A dark turtleneck, suede jacket and good jeans. The fragrance already takes care of the spices; you do not need to look like you run a restaurant."
  },
  {
    "sr": "Bela lanena košulja, bež pantalone i lagane patike. Opušteno, čisto i mediteranski. Ako uz to držite čašu limunade, niko neće proveravati da li ste zaista na odmoru.",
    "en": "A white linen shirt, beige trousers and light sneakers. Relaxed, clean and Mediterranean. Add a glass of lemonade and nobody will question whether you are actually on holiday."
  },
  {
    "sr": "Bela majica, svetloplava košulja, bež pantalone i dobre patike. Svežina bez napora. Naočare za sunce su poželjne, ali nemojte ih nositi u zatvorenom. Imperial Ocean nije dozvola da glumite filmsku zvezdu.",
    "en": "A white T-shirt, light blue shirt, beige trousers and good sneakers. Effortless freshness. Sunglasses are welcome, but take them off indoors. Imperial Ocean is not a licence to act like a movie star."
  },
  {
    "sr": "Bela lanena košulja, svetle pantalone i dobre mokasine. Može i jednostavna majica. Zlatna bočica nije poziv da obučete zlatni sako. Ostavimo nešto i za ljude koji nastupaju u Las Vegasu.",
    "en": "A white linen shirt, light trousers and good loafers. A simple T-shirt works too. The gold bottle is not an invitation to wear a gold blazer. Leave something for the performers in Las Vegas."
  },
  {
    "sr": "Svilena bluza, elegantne pantalone ili jednostavna haljina. Nežni tonovi, dobar nakit i malo samopouzdanja. Maleka već ima kraljevsko ime; kruna je zaista nepotrebna.",
    "en": "A silk blouse, tailored trousers or a simple dress. Soft colours, good jewellery and a little confidence. Maleka already has a royal name; an actual crown is entirely unnecessary."
  },
  {
    "sr": "Bela košulja, tamne pantalone, kožni kaiš i dobar sat. Ili jednostavno crna majica i kvalitetna jakna. I Will ne traži smoking, ali traži da znate gde ste krenuli. Ili makar da izgledate kao da znate.",
    "en": "A white shirt, dark trousers, a leather belt and a good watch. Or simply a black tee and a quality jacket. I Will doesn't require a tuxedo, but it helps to look like you know exactly where you're going."
  },
  {
    "sr": "Bela majica, kvalitetne farmerke, lagana jakna ili košulja sa zavrnutim rukavima. Ovaj miris ne traži crveni tepih. Dovoljno je da se pojavite, izgledate opušteno i prepustite ostalima da procene da li je ime parfema opravdano.",
    "en": "A white T-shirt, good jeans, a light jacket or a shirt with rolled-up sleeves. This scent doesn't need a red carpet. Just show up, look relaxed and let everyone else decide whether its name is justified."
  },
  {
    "sr": "Bela košulja, svetle pantalone, čiste patike i sat koji pokazuje tačno vreme, čak i kada vi kasnite. Hectic najbolje ide uz jednostavnu, urednu garderobu i onu vrstu opuštenosti zbog koje izgleda kao da ništa ne radite na silu.",
    "en": "A white shirt, light trousers, clean sneakers and a watch that tells the right time, even when you're running late. Hectic works best with simple, polished clothes and the kind of relaxed confidence that never looks forced."
  },
  {
    "sr": "Tamno odelo, kašmirski džemper, kvalitetan kaput ili jednostavna crna košulja. Naxos voli eleganciju, ali ne zahteva posebnu ceremoniju. Dobar sat, miran korak i malo samopouzdanja sasvim su dovoljni. Kravata je opciona. Utisak nije.",
    "en": "A dark suit, cashmere sweater, fine coat or a simple black shirt. Naxos appreciates elegance without demanding a ceremony. A good watch, an unhurried step and some confidence are quite enough. The tie is optional. The impression isn't."
  },
  {
    "sr": "Tamna košulja, dobro skrojene pantalone, kožne cipele i sat bez previše dokazivanja. Ili obična bela košulja sa zavrnutim rukavima. The One najbolje funkcioniše kada izgledate kao da niste proveli dva sata pred ogledalom, čak i ako jeste.",
    "en": "A dark shirt, tailored trousers, leather shoes and an understated watch. Or a simple white shirt with rolled-up sleeves. The One works best when you look like you haven't spent two hours in front of the mirror, even if you have."
  },
  {
    "sr": "Crna košulja, kvalitetne farmerke ili lepo skrojene pantalone. Za posebnu priliku, sako preko jednostavne majice. Nije važna cena garderobe, već kako je nosite. Désir du Coeur ionako najbolje funkcioniše kada se ne trudite previše da ostavite utisak.",
    "en": "A black shirt, good jeans or tailored trousers. For a special occasion, a blazer over a simple T-shirt. It's not about how much your clothes cost, but how you wear them. Désir du Coeur works best when you aren't trying too hard to impress."
  },
  {
    "sr": "Bela lanena košulja, bež pantalone i čiste patike. Za veče, svetlosivi sako i jednostavan sat.",
    "en": "A white linen shirt, beige trousers and clean sneakers. Add a light grey blazer and a simple watch for the evening."
  },
  {
    "sr": "Tamnosiva rolka, vuneni kaput i kožne čizme. Za veče, crna košulja i sako.",
    "en": "A charcoal turtleneck, wool coat and leather boots. For evening, a black shirt and tailored blazer."
  },
  {
    "sr": "Bela košulja od lana, svetle pantalone i mokasine. Bez suvišnih detalja.",
    "en": "A white linen shirt, light trousers and loafers. Keep the details understated."
  },
  {
    "sr": "Lanena košulja, svetle pantalone, mokasine ili čiste bele patike.",
    "en": "Linen shirt, light trousers, loafers or crisp white sneakers."
  },
  {
    "sr": "Bela lanena košulja, bež pantalone i mokasine. Za veče, svetli sako i čista bela majica.",
    "en": "White linen shirt, beige trousers and loafers. For evening, a light blazer and crisp white T-shirt."
  },
  {
    "sr": "Svetloplava košulja, bež pantalone i bele patike; uveče lagani sako.",
    "en": "Pale-blue shirt, beige trousers and white sneakers; a light blazer after dark."
  },
  {
    "sr": "Tamnoplava košulja, krojene pantalone i kožne mokasine. Za veče, sako bez kravate.",
    "en": "Navy shirt, tailored trousers and leather loafers. For evening, add an unstructured blazer."
  },
  {
    "sr": "Crna rolka, tamni kaput i kožne čizme. Za veče, bordo košulja i crne pantalone.",
    "en": "Black turtleneck, dark coat and leather boots. For evening, a burgundy shirt and black trousers."
  },
  {
    "sr": "Krem rolka, svetli kaput i elegantne patike. Za veče, tamnoplava košulja i sako.",
    "en": "Cream turtleneck, light coat and sleek sneakers. For evening, a navy shirt and blazer."
  },
  {
    "sr": "Bela košulja, tamnoplavi sako i elegantne pantalone. Za opušteniji dan, polo majica i mokasine.",
    "en": "White shirt, navy blazer and tailored trousers. For a relaxed day, a polo shirt and leather loafers."
  },
  {
    "sr": "Bela lanena košulja, bež pantalone i mokasine. Za veče, svetli sako i diskretan sat.",
    "en": "White linen shirt, beige trousers and loafers. For evening, a light blazer and understated watch."
  },
  {
    "sr": "Bež džemper, tamne farmerke, kožne čizme i vuneni kaput. Za leto, lanena košulja.",
    "en": "Beige knitwear, dark jeans, leather boots and a wool coat. In summer, a linen shirt."
  },
  {
    "sr": "Bela lanena košulja, svetle pantalone i mokasine. Za posao, jednostavan svetlosivi sako.",
    "en": "White linen shirt, light trousers and loafers. For work, add a simple light-grey blazer."
  },
  {
    "sr": "Krem džemper, tamne farmerke i kožne čizme. Za veče, crna košulja i lagani sako.",
    "en": "Cream knitwear, dark jeans and leather boots. For evening, a black shirt and light blazer."
  },
  {
    "sr": "Bela lanena košulja, bež pantalone i mokasine. Za veče, svetli džemper i diskretan sat.",
    "en": "White linen shirt, beige trousers and loafers. For evening, a light knit and understated watch."
  },
  {
    "sr": "Bela polo majica, svetle chino pantalone i kožne mokasine. Za večernji izlazak, teget sako.",
    "en": "White polo shirt, light chinos and leather loafers. Add a navy blazer for an evening out."
  },
  {
    "sr": "Bela lanena košulja, svetle pantalone i patike. Ili obična majica, farmerke i sunčane naočare.",
    "en": "White linen shirt, light trousers and sneakers. Or a simple T-shirt, jeans and sunglasses."
  },
  {
    "sr": "Bela košulja, teget sako i elegantne mokasine. Za leto, lan i diskretan zlatni detalj.",
    "en": "A white shirt, navy blazer and elegant loafers. For summer, linen with a subtle gold accent."
  },
  {
    "sr": "Crno odelo, svilena košulja i kožne cipele. Ili tamna rolka, kaput i sat koji ne traži pažnju.",
    "en": "A black suit, silk shirt and leather shoes. Or a dark turtleneck, tailored coat and an understated watch."
  }

];

export default entries;
