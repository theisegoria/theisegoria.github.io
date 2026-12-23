# Addition by hand: the pressure cooker (exec'd by build.py). Lab 2 is 3D.
add_expansion('pressure-cookers','Pressure cookers: hotter water, faster food','圧力鍋：水を熱くして、速く調理する',r"""Water in an open pot cannot get hotter than its boiling point, however fierce the flame: extra heat only makes more steam. A pressure cooker gets round this by sealing the pot. The steam cannot leave, the pressure inside rises, and at a higher pressure water has to be hotter before it will boil.

At twice the pressure of the air the water sits near 120 °C in place of 100, and because the chemistry of cooking roughly doubles in speed for every ten degrees, food is done in about a quarter of the time.

The pressure is set by nothing more elaborate than a small weight resting on a narrow pipe. These experiments follow the boiling curve up and down, open the cooker and weigh its valve, and time a dish from cold.""",r"""ふたのない鍋の水は、火をどれほど強くしても、沸点より熱くなれません。余分な熱は、蒸気を増やすだけです。圧力鍋は、鍋を密閉することで、この制約を回避します。蒸気が逃げられないので中の圧力が上がり、圧力が高いと、水はより高い温度にならなければ沸騰しません。

大気の 2 倍の圧力では、水は 100 °C ではなく 120 °C 近くになります。調理の化学反応は 10 度ごとにおよそ 2 倍速くなるので、食品は約 4 分の 1 の時間で仕上がります。

その圧力を決めているのは、細い管の上に載った小さなおもりだけです。ここでの実験では、沸騰曲線を上下にたどり、鍋を開けて弁のおもりを量り、冷たい状態からの調理時間を測ります。""",'engineering','Pressure as force per area, heat capacity, latent heat','単位面積あたりの力としての圧力、熱容量、潜熱','NIST Chemistry WebBook · Water: phase change data and Antoine equation parameters','https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=4',[
L('boiling-pressure','1. Boiling point against pressure','1. 圧力と沸点',
 r"""Molecules leave the surface of water all the time, and in a closed space they build up a pressure of vapor that depends only on the temperature. This vapor pressure climbs steeply: it is 3 kPa at room temperature, 47 kPa at 80 °C and 101 kPa at 100 °C. Water boils when bubbles of vapor can grow inside it, and they can only do that when the vapor pressure matches the pressure pressing on the water.

Try: Raise the pressure above the air outside, or climb to a greater height above sea level, and watch the boiling point move along the curve.

So the boiling point is not a property of water alone. It is the temperature at which the vapor pressure curve meets whatever pressure the surroundings supply. Lower the pressure by climbing a mountain and water boils cooler; raise it by sealing the pot and water boils hotter.""",
 r"""水の表面からは、絶えず分子が飛び出しています。閉じた空間では、その分子が蒸気の圧力を作り、その大きさは温度だけで決まります。この蒸気圧は急に高くなり、室温で 3 kPa、80 °C で 47 kPa、100 °C で 101 kPa です。水が沸騰するのは、水の中で蒸気の泡が成長できるときで、それは蒸気圧が、水を押している圧力に等しくなったときに限られます。

試す：外気より高い圧力を上げたり、標高を高くしたりして、沸点が曲線に沿って動くのを見てください。

つまり、沸点は水だけで決まる性質ではありません。蒸気圧の曲線が、周囲の与える圧力と交わる温度です。山に登って圧力を下げれば水は低い温度で沸騰し、鍋を密閉して圧力を上げれば高い温度で沸騰します。""",
 [('Vapor pressure','蒸気圧',r"\log_{10}p_{\rm vap}=A-\frac{B}{C+T}"),
  ('Air pressure at height','標高と気圧',r"\begin{aligned}&p_{\rm air}(h)\\&\quad=101.3\left(1-2.256\times10^{-5}h\right)^{5.256}\ \mathrm{kPa}\end{aligned}"),
  ('Cooking speed','調理の速さ',r"\text{speed}=2^{(T-100)/10}")],
 r'A cooker holding 100 kPa above the air has 201 kPa inside, and the curve gives a boiling point of 120.5 °C. The speed of cooking is \(2^{20.5/10}=4.2\) times that at 100 °C, so an hour of simmering becomes 14 minutes. At 3000 m the air is at 70 kPa and an open pot boils at 90 °C, where food cooks at half speed. On the summit of Everest, at 31 kPa, water boils at 70 °C.',
 r'外気より 100 kPa 高い圧力を保つ鍋の中は 201 kPa で、曲線から沸点は 120.5 °C です。調理の速さは 100 °C のときの \(2^{20.5/10}=4.2\) 倍なので、1 時間の煮込みは 14 分になります。標高 3000 m では大気は 70 kPa で、ふたのない鍋は 90 °C で沸騰し、調理の速さは半分になります。エベレストの山頂では 31 kPa で、水は 70 °C で沸騰します。',
 r'The vapor pressure comes from the Antoine equation with two sets of constants, good to about half a per cent between 1 and 200 °C. The doubling of speed for every 10 degrees is a rule of thumb: real foods range from about 1.5 to 3, and some changes, such as browning, depend on dryness more than on temperature.',
 r'蒸気圧は、2 組の定数を使ったアントワン式によるもので、1 °C から 200 °C の間で約 0.5 % の精度です。10 度ごとに速さが 2 倍になるというのは目安で、実際の食品では約 1.5 倍から 3 倍まで幅があります。焼き色がつくといった変化は、温度よりも乾き具合に左右されます。',
 r'Why does turning up the flame under an open pot of boiling water not cook the food faster?',r'沸騰しているふたのない鍋の火を強めても、調理が速くならないのはなぜですか。',
 r'The water is already at the temperature where its vapor pressure equals the pressure of the air, so it cannot get hotter. The extra heat goes into turning water to steam, and the food sits in water at the same temperature as before.',
 r'水はすでに、蒸気圧が大気圧に等しくなる温度にあるので、それ以上熱くなれません。余分な熱は水を蒸気に変えることに使われ、食品は前と同じ温度の水の中にあります。',
 [p('pg','Pressure above the air outside (kPa)','外気より高い圧力（kPa）',0,150,5,100),p('h','Height above sea level (m)','標高（m）',0,5000,100,0)]),
L('weighted-valve','2. The cooker and its weighted valve','2. 圧力鍋とおもり式の弁',
 r"""The simplest regulator is a weight sitting on the open end of a narrow pipe. Steam inside pushes up on the weight with a force equal to the pressure difference times the area of the bore, and gravity pulls down with the weight’s mass times \(g\).

Try: Change the mass of the weight and the bore of the pipe to set the pressure, and check that the power of the ring does not change it.

While the steam force is the smaller, the pipe stays shut and the pressure climbs. Once it is the larger, the weight lifts, steam escapes and the pressure falls back, so the weight hovers and rocks at exactly the pressure where the two balance. Nothing about that pressure depends on the heat: it is fixed by a mass and a diameter.

The same pressure acts on the whole lid, whose area is thousands of times that of the pipe, so the lid must lock to the pot, and a second, larger outlet stands by in case the pipe blocks.""",
 r"""最も単純な調圧器は、細い管の開いた端に載せたおもりです。中の蒸気は、圧力差に管の断面積を掛けた力でおもりを押し上げ、重力は、おもりの質量に \(g\) を掛けた力で引き下げます。

試す：おもりの質量と管の内径を変えて圧力を決めてください。コンロの電力を変えても、その圧力が変わらないことを確かめてください。

蒸気の力のほうが小さい間は、管は閉じたままで圧力が上がります。蒸気の力のほうが大きくなると、おもりが浮いて蒸気が逃げ、圧力が下がります。こうして、おもりは二つの力がつり合う圧力ちょうどで浮いて揺れます。この圧力は火力とは関係がなく、質量と直径だけで決まります。

同じ圧力がふた全体にもかかり、ふたの面積は管の数千倍あるので、ふたは鍋に固定されなければなりません。管が詰まった場合に備えて、より大きい第二の出口も用意されています。""",
 [('Balance at the valve','弁でのつり合い',r"\begin{aligned}&\Delta p\cdot\frac{\pi d^{2}}{4}=mg\\&\Rightarrow\quad\Delta p=\frac{4mg}{\pi d^{2}}\end{aligned}"),
  ('Force on the lid','ふたにかかる力',r"F_{\rm lid}=\Delta p\cdot\frac{\pi D^{2}}{4}"),
  ('Steam escaping','逃げる蒸気の量',r"\dot m_{\rm steam}=\frac{P}{h_{fg}}")],
 r'A 74 g weight on a 3 mm bore: the bore has an area of 7.07 mm², the weight is 0.726 N, and the pressure held is \(0.726/7.07\times10^{-6}=103\) kPa, where water boils at 121 °C. On a 22 cm lid the same pressure pushes with 3.9 kN, the weight of 400 kg. A 1500 W ring left on full boils off \(1500/2.2\times10^{6}=0.68\) g of water a second, 41 g a minute, so half a liter lasts 12 minutes.',
 r'内径 3 mm の管に 74 g のおもりを載せた場合です。管の断面積は 7.07 mm²、おもりの重さは 0.726 N で、保たれる圧力は \(0.726/7.07\times10^{-6}=103\) kPa となり、水は 121 °C で沸騰します。直径 22 cm のふたには、同じ圧力が 3.9 kN、つまり 400 kg の重さに当たる力をかけます。1500 W のコンロを全開のままにすると、毎秒 \(1500/2.2\times10^{6}=0.68\) g、毎分 41 g の水が蒸発し、0.5 リットルは 12 分でなくなります。',
 r'The cooker is a generic 22 cm stovetop design drawn to scale, with the vent pipe and weight enlarged enough to be seen. Modern cookers mostly use a spring-loaded valve, which obeys the same balance with a spring force in place of the weight. All the heat is taken to reach the water, and the latent heat is taken as a constant 2.2 MJ/kg.',
 r'鍋は、一般的な直径 22 cm のコンロ用を縮尺どおりに描いたもので、蒸気口の管とおもりは見えるように大きくしてあります。最近の圧力鍋の多くはばね式の弁を使いますが、おもりの代わりにばねの力が入るだけで、同じつり合いに従います。熱はすべて水に届くものとし、潜熱は 2.2 MJ/kg で一定としています。',
 r'A cooker’s weight is replaced by one twice as heavy. What happens to the pressure, and to the temperature?',r'圧力鍋のおもりを、2 倍の重さのものに取り替えます。圧力と温度はどうなりますか。',
 r'The pressure above the air outside doubles, because the same bore must now support twice the force. The temperature rises by much less than double: from about 121 °C at 103 kPa to about 134 °C at 205 kPa, since the boiling curve steepens as it climbs.',
 r'同じ管で 2 倍の力を支えなければならないので、外気より高い分の圧力は 2 倍になります。温度の上がり方は、それよりずっと小さくなります。沸騰曲線は上へ行くほど急になるので、103 kPa での約 121 °C から、205 kPa での約 134 °C になります。',
 [p('m','Mass of the weight (g)','おもりの質量（g）',20,120,1,74),p('d','Bore of the vent pipe (mm)','蒸気口の管の内径（mm）',2.5,4,0.5,3),p('w','Power of the ring (W)','コンロの電力（W）',500,2500,100,1500)]),
L('cooker-warmup','3. From cold to done','3. 冷たい状態から仕上がりまで',
 r"""A pressure cooker does not save time at every stage. First the water and the pot must be heated, and that takes as long as it would in any pot: the heat needed is the heat capacity times the rise in temperature, and it arrives at the power of the ring.

Try: Raise the valve pressure from zero and watch the total time fall quickly at first and then level off.

The sealed pot then keeps climbing past 100 °C to its regulated temperature, which costs a little more time. Only then does the gain begin, with every minute at 120 °C worth about four at 100.

Adding up cooking progress along the whole temperature curve gives the time at which the dish is done. Because the heating stage is untouched, the total falls quickly with the first 50 kPa and then levels off, which is why domestic cookers stop near 100 kPa.""",
 r"""圧力鍋は、すべての段階で時間を節約するわけではありません。まず水と鍋を温めなければならず、これにはどんな鍋でも同じ時間がかかります。必要な熱は熱容量に温度上昇を掛けたもので、それがコンロの電力で供給されます。

試す：弁の圧力を 0 から上げて、合計時間が最初は大きく減り、その後は頭打ちになるのを見てください。

密閉した鍋は、その後も 100 °C を超えて調圧温度まで上がり続け、これにもう少し時間がかかります。得をするのはそこからで、120 °C での 1 分は、100 °C での約 4 分に相当します。

温度曲線の全体にわたって調理の進み具合を足し合わせると、料理が仕上がる時間が分かります。加熱の段階は変わらないので、合計時間は最初の 50 kPa で大きく減り、その後は頭打ちになります。家庭用の圧力鍋が 100 kPa 付近にとどまるのは、このためです。""",
 [('Heating time','加熱時間',r"t_{\rm heat}=\frac{(m_wc_w+m_pc_p)(T_{\rm reg}-T_0)}{P}"),
  ('When the dish is done','仕上がりの条件',r"\int_0^{t_{\rm done}}2^{(T(t)-100)/10}\,dt=t_{\rm need}")],
 r'One liter of water in a 1.5 kg aluminum pot has a heat capacity of \(4186+1350=5536\) J/K. On 1500 W it reaches 100 °C from 20 °C in \(5536\times80/1500=295\) s, 4.9 minutes, and 120.5 °C in 6.2 minutes. A dish needing 60 minutes at a simmer is done 64 minutes after lighting the ring in the open pot and 20 minutes after in the sealed one. At 150 kPa it would take 14 minutes, of which 6.6 are spent heating up.',
 r'1.5 kg のアルミニウムの鍋に入れた 1 リットルの水の熱容量は、\(4186+1350=5536\) J/K です。1500 W では、20 °C から 100 °C まで \(5536\times80/1500=295\) 秒、つまり 4.9 分、120.5 °C までは 6.2 分かかります。弱火で 60 分かかる料理は、ふたのない鍋では点火から 64 分後、密閉した鍋では 20 分後に仕上がります。150 kPa なら 14 分で、そのうち 6.6 分は加熱に費やされます。',
 r'The pot is a 1.5 kg aluminum one starting at 20 °C, all the heat is taken to reach it, and losses to the room are ignored. The heat needed to warm the food itself and the time for the pressure to fall afterwards are left out; both lengthen a real recipe by several minutes.',
 r'鍋は 1.5 kg のアルミニウム製で、20 °C から始めます。熱はすべて鍋に届くものとし、部屋への損失は無視しています。食品そのものを温める熱と、調理後に圧力が下がるまでの時間は含めていません。どちらも、実際の調理を数分長くします。',
 r'Why does a cooker that held 300 kPa not cook much faster than one that holds 100 kPa?',r'300 kPa を保つ圧力鍋が、100 kPa を保つものより大幅に速くならないのはなぜですか。',
 r'At 100 kPa the cooking stage is already down to a few minutes, and most of what remains is the time to heat the water and pot, which higher pressure lengthens slightly. There is little left to save, while the forces on the lid would be three times as large.',
 r'100 kPa でも、調理の段階はすでに数分まで短くなっています。残りの大半は水と鍋を温める時間で、圧力を高くするとこれはむしろ少し長くなります。節約できる余地はほとんどなく、ふたにかかる力は 3 倍になります。',
 [p('pg','Valve pressure above the air outside (kPa)','外気より高い弁の圧力（kPa）',0,150,5,100),p('need','Simmering time the dish needs (min)','料理に必要な煮込み時間（分）',10,120,5,60),p('kg','Water (kg)','水（kg）',0.5,4,0.25,1),p('w','Power of the ring (W)','コンロの電力（W）',500,2500,100,1500)])])
