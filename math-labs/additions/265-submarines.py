# Addition by hand: submarines (exec'd by build.py). All three labs are 3D.
add_expansion('submarines','Submarines: floating on purpose, sinking on purpose','潜水艦：ねらって浮き、ねらって沈む',r'A submarine weighs exactly what it displaces, and everything interesting about it follows from how fragile that equality is. The first experiment floods and blows the ballast tanks, the second shows why a perfectly balanced boat will not stay at its depth, and the third tilts the boat by pumping water from end to end and then squeezes its hull until the steel yields or the plating buckles.',r'潜水艦の重さは、押しのけた水の重さとちょうど等しく、その等しさのもろさから、この乗り物の興味深い性質がすべて生まれます。1 つ目の実験ではバラストタンクに水を入れ、また吹き出します。2 つ目では、完全につり合った艦がなぜその深さにとどまれないかを見ます。3 つ目では、水を艦の端から端へ移して傾け、次に、鋼が降伏するか板が座屈するまで艦体を締めつけます。','engineering',r'buoyancy, Boyle’s law, moments, simple differential equations',r'浮力、ボイルの法則、力のモーメント、簡単な微分方程式','Martin Renilson · Submarine Hydrodynamics (Springer)','https://link.springer.com/book/10.1007/978-3-319-79057-2',[
L('sub-ballast','1. Dive and surface','1. 潜航と浮上',
 r"""On the surface a submarine is an ordinary ship, held up by air in tanks wrapped round the ends of its hull. To dive, it opens valves at the top of these main ballast tanks. The air rushes out, the sea comes in through holes in the bottom that are always open, and the boat settles until it weighs just what it displaces.

Try: Press Let go, then drag the gold point below the hollow one and let go again.

Submerged, the tanks are kept completely full, and there is a good reason. Air trapped above the water in a tank with an open bottom is at the pressure of the sea outside, which grows by one atmosphere every 10 m. At 100 m the same air fills one eleventh of the room it had at the surface. Let the boat sink a little and the air shrinks, lift is lost, and it sinks faster; let it rise and the air swells and carries it up. A half-empty tank is a balance on a knife edge.

To come up in earnest, high-pressure bottles blow air into the tanks and push the water out. The price rises with depth: emptying 300 cubic meters takes 330 cubic meters of air at the surface, measured at atmospheric pressure, but over 6000 at 200 m, about all that the bottles hold. That is why boats usually drive up on their planes and blow the tanks only near the surface, and why a flooded boat at great depth has so little time.""",
 r"""水上の潜水艦はふつうの船で、艦体の両端を包むタンクの空気に支えられています。潜るときは、このメインバラストタンクの上にある弁を開きます。空気が吹き出し、いつも開いている底の穴から海水が入り、艦は、押しのけた水と重さがちょうど等しくなるまで沈みます。

試す：「放す」を押し、次に金色の点を白抜きの点より下へドラッグして、もう一度放してください。

潜航中、タンクは完全に満水にしておきます。それには理由があります。底の開いたタンクで水の上に閉じ込められた空気は、外の海と同じ圧力で、10 m ごとに 1 気圧ずつ増えます。100 m では、同じ空気の体積が水面での 11 分の 1 になります。艦が少し沈むと空気が縮み、浮力が減って、さらに速く沈みます。少し上がると空気が膨らみ、艦を持ち上げます。半分空いたタンクは、刃の上のつり合いです。

本格的に浮上するには、高圧のボンベから空気をタンクに吹き込み、水を押し出します。その代償は深さとともに大きくなります。300 立方メートルを空にするのに要る空気は、大気圧で測って、水面近くなら約 330 立方メートルですが、200 m では 6000 立方メートルを超え、ボンベのほぼすべてになります。そのため艦はふつう、潜舵を使って前進しながら上がり、水面近くでだけタンクを吹きます。深い所で浸水した艦に残された時間がわずかなのも、このためです。""",
 [('Air in an open tank','底の開いたタンクの空気',r"\begin{aligned}V(z)&=\frac{A}{1+z/h_a}\\h_a&=\frac{p_0}{\rho g}=10.1\ \mathrm m\end{aligned}"),
  ('Net lift','正味の浮力',r"F(z)=\rho g\,V(z)-w\,g"),
  ('Unstable balance','不安定なつり合い',r"z_c=h_a\Bigl(\frac{\rho A}{w}-1\Bigr)"),
  ('Vertical motion','上下の運動',r"2m\,\ddot z=-F(z)-\tfrac12\rho C_dS\,\dot z\,|\dot z|")],
 r'The boat has taken on 120 t of extra water and there is \(A=2000\ \mathrm{m^3}\) of air (measured at the surface) in the tanks. At 100 m it fills \(2000/(1+100/10.08)=183\ \mathrm{m^3}\) and lifts \(1.025\times183=188\) t, so the net lift is 68 t upward and the boat rises. The balance lies where \(1.025\,V=120\) t, at \(z_c=10.08\,(1.025\times2000/120-1)=162\) m. Released at 180 m with the very same air, the boat sinks.',
 r'艦に 120 t の余分な水が入り、タンクには（水面で測って）\(A=2000\ \mathrm{m^3}\) の空気があります。100 m での体積は \(2000/(1+100/10.08)=183\ \mathrm{m^3}\)、浮力は \(1.025\times183=188\) t なので、正味で上向きに 68 t となり、艦は浮き上がります。つり合うのは \(1.025\,V=120\) t になる所、\(z_c=10.08\,(1.025\times2000/120-1)=162\) m です。まったく同じ空気でも、180 m で放せば艦は沈みます。',
 r'The boat is a generic one: 2400 cubic meters of hull, 300 of ballast tank and 6000 of stored air, all of the right order for its size. The air is taken to stay at the temperature of the sea; air blown from bottles comes out freezing cold and at first fills even less. The boat stays level, and the water that follows it as it moves counts as much mass as the boat itself, a usual estimate for a long cylinder moving sideways.',
 r'艦は一般的なもので、艦体 2400 立方メートル、バラストタンク 300 立方メートル、蓄えた空気 6000 立方メートルとし、どれも大きさに見合った値です。空気の温度は海水と同じとしています。実際にボンベから吹き込む空気は凍るほど冷たく、初めは体積がさらに小さくなります。艦は水平のままとし、一緒に動く水の質量は艦と同じとしています。横向きに動く長い円柱でよく使われる見積もりです。',
 'Why are the ballast tanks open to the sea at the bottom instead of being closed and strong?','バラストタンクを、閉じた丈夫なものにせず、底を海に開いておくのはなぜですか？',
 r'Because the pressure is then the same inside and out, their walls carry almost no load and can be thin and light. Only the pressure hull and a few small tanks inside it must withstand the depth. The cost is that air in such tanks obeys the sea, so they can only be used completely full or, at the surface, completely empty.',
 r'内側と外側の圧力が同じになるので、壁にはほとんど力がかからず、薄く軽く作れるからです。深さに耐えなければならないのは、耐圧殻と、その中のいくつかの小さなタンクだけです。その代わり、タンクの空気は海の圧力に従うので、完全に満水にするか、水面で完全に空にするかの使い方しかできません。',
 [p('z',r'Depth \(z\) (m)',r'深さ \(z\)（m）',0,300,1,100),p('A',r'Air let into the tanks \(A\) (\(\mathrm{m^3}\) at the surface)',r'タンクに入れた空気 \(A\)（水面での \(\mathrm{m^3}\)）',0,6000,50,2000),p('w',r'Extra weight \(w\) (t)',r'余分な重さ \(w\)（t）',0,250,5,120)]),
L('sub-depth','2. Why a submarine cannot simply hover','2. 潜水艦がただ止まっていられない理由',
 r"""Suppose the tanks are full and the boat has been trimmed until it weighs exactly what it displaces. It hangs in the water at rest. Now a breath of current pushes it a meter down. Will it come back?

Try: Press Let it drift. Then add a denser layer below, and after that give the boat speed and use the planes.

It will not. A meter deeper, the water is a little denser, because water itself is slightly compressible; that alone would push the boat back up. But a steel hull is a thin shell full of air, and the same pressure squeezes it more than half as much again. It displaces less while weighing the same, so it is now heavier than the water it replaces. The difference is only about seven kilograms for each meter in a boat of 2460 tonnes, but nothing opposes it. The drift grows by a factor \(e\) every four and a half minutes, and after half an hour the boat is far from where it was.

So a submarine always needs someone to hold it. Under way, small wings at bow and stern do it: their lift grows with the square of the speed, and a walking pace is enough. At rest, a pump trades a few hundred kilograms of water with the sea, back and forth, for as long as the boat must wait.

The sea sometimes helps. Where cold or salty water lies under warmer or fresher water, the density rises quickly with depth, faster than the hull is squeezed, and the hilltop of energy turns into a bowl. A boat trimmed to float on such a layer can stop its engines and sit there.""",
 r"""タンクは満水で、重さと押しのける水の重さがちょうど等しくなるまで調整したとします。艦は水中に静かに浮いています。そこへわずかな流れが来て、1 m 押し下げました。艦は戻ってくるでしょうか。

試す：「漂わせる」を押してください。次に下に密度の大きい層を加え、その後で艦に速さを与えて潜舵を使ってください。

戻ってきません。1 m 深い所では、水もわずかに縮むので、密度が少し大きくなります。それだけなら艦は押し戻されます。ところが鋼の艦体は空気の詰まった薄い殻で、同じ圧力で水の 1.6 倍ほど縮みます。重さは変わらないのに押しのける水が減り、艦は周りの水より重くなります。その差は、2460 トンの艦で 1 m あたりわずか 7 kg ほどですが、逆らうものがありません。ずれは 4 分半ごとに \(e\) 倍になり、30 分もすると、艦は元の場所から遠く離れています。

そのため潜水艦には、いつも深さを保つ働きが必要です。航行中は、艦首と艦尾の小さな翼がそれを担います。揚力は速さの 2 乗で増えるので、歩くほどの速さで足ります。止まっているときは、ポンプが数百 kg の水を海との間で出し入れし、待っている間ずっと続けます。

海が助けてくれることもあります。暖かい水や塩分の薄い水の下に、冷たい水や塩分の濃い水があると、密度は深さとともに急に大きくなり、艦体が縮むより速く増えます。エネルギーの丘は鉢に変わり、その層に浮くように調整した艦は、推進を止めてとどまっていられます。""",
 [('How much each is squeezed','それぞれの縮み方',r"\begin{aligned}\kappa_w&=\frac1{K_w}\\\kappa_h&=\frac{R}{Et}\Bigl(\frac52-2\nu\Bigr)\end{aligned}"),
  ('The spring of the deep','深さのばね',r"k=gV\Bigl(\frac{d\rho}{dz}+\rho^2g(\kappa_w-\kappa_h)\Bigr)"),
  ('Drift without control','制御しないときの漂い',r"x(t)\approx x_0\cosh\frac t\tau,\quad\tau=\sqrt{\frac{2m}{-k}}"),
  ('Lift of the planes','潜舵の揚力',r"F=\tfrac12\rho U^2S\,C_L(\delta)")],
 r'For \(R=4\) m, \(E=207\) GPa and 40 mm plating that the frames stiffen to the equal of 52 mm, \(\kappa_h=\frac{4}{207\times10^9\times0.052}\times1.9=7.1\times10^{-10}\) per pascal; for sea water \(1/2.34\times10^{-9}=4.3\times10^{-10}\). With \(V=2400\ \mathrm{m^3}\) the boat becomes \(2400\times1025^2\times9.81\times2.8\times10^{-10}=6.9\) kg too heavy for every meter it sinks, a spring of \(-68\) N/m. The moving mass, boat and water together, is \(4.92\times10^6\) kg, so \(\tau=\sqrt{4.92\times10^6/68}=270\) s.',
 r'\(R=4\) m、\(E=207\) GPa、板厚 40 mm で、フレームの補強により 52 mm に相当するとすると、\(\kappa_h=\frac{4}{207\times10^9\times0.052}\times1.9=7.1\times10^{-10}\)（1 Pa あたり）、海水では \(1/2.34\times10^{-9}=4.3\times10^{-10}\) です。\(V=2400\ \mathrm{m^3}\) なら、艦は 1 m 沈むごとに \(2400\times1025^2\times9.81\times2.8\times10^{-10}=6.9\) kg ずつ重すぎるようになります。これは \(-68\) N/m のばねです。動く質量は艦と水を合わせて \(4.92\times10^6\) kg なので、\(\tau=\sqrt{4.92\times10^6/68}=270\) s です。',
 r'The hull is treated as a long plain tube with its frames smeared into the plating. Real boats also carry rubber tiles and other soft fittings that are squeezed much more, which makes the instability stronger, and most of the sea has some density gradient, which makes it weaker. The controllers and the size of the planes are simple textbook choices, and waves, currents and crew movements are left out.',
 r'艦体は、フレームの分を板にならして加えた、長い単純な筒として扱っています。実際の艦には、はるかに縮みやすいゴムのタイルなどが付いていて、不安定さは強まります。一方、海にはたいてい多少の密度の勾配があり、不安定さを弱めます。制御の方式と潜舵の大きさは教科書的な単純なもので、波、海流、乗員の動きは省いています。',
 'A solid steel ball and a hollow one are both trimmed to float in mid-water with a little foam. Leaving the foam aside, which one could hover by itself?','中身の詰まった鋼の球と中空の球があり、どちらも少しの発泡材で水中に浮くように調整してあります。発泡材の影響を除くと、ひとりでに同じ深さにとどまれるのはどちらですか？',
 r'The solid one. What matters is which is squeezed more, the body or the water. Solid steel is about seventy times stiffer than water, so going deeper it keeps its volume while the water gets denser, and it is pushed back up. A thin hollow shell shrinks more than the water does and runs away.',
 r'中身の詰まった球です。大切なのは、物体と水のどちらがより縮むかです。固体の鋼は水の約 70 倍も縮みにくいので、深くなっても体積が変わらず、水の密度だけが増えて押し戻されます。薄い中空の殻は水より大きく縮むので、離れていってしまいます。',
 [p('x0',r'Nudge \(x_0\) (m, down is positive)',r'ずらす量 \(x_0\)（m、下向きが正）',-5,5,0.5,1),p('layer',r'Extra density per meter of depth (\(\mathrm{g/m^3}\))',r'1 m 深くなるごとの密度の増加（\(\mathrm{g/m^3}\)）',0,20,0.5,0),p('U',r'Speed \(U\) (knots)',r'速さ \(U\)（ノット）',0,10,0.5,0),c('mode','Depth keeping','深さを保つ方法',0,2,1,0,[['None','なし'],['Planes','潜舵'],['Hovering pump','ホバリングポンプ']])]),
L('sub-hull','3. Trim and the squeeze of the deep','3. トリムと深海の締めつけ',
 r"""Pump a few tonnes of water from a tank at one end of a submarine to a tank at the other, and the whole boat tilts. On the surface a ship resists such tilting with its wide waterplane. Under water there is none: the boat hangs from its center of buoyancy \(B\), and all that rights it is its center of gravity \(G\) lying a few tens of centimeters lower.

Try: Move the water, then switch to the ring of hull, take frames away by widening their spacing, and go deeper.

The tilt follows from moments alone: \(\tan\theta\) is the moment of the water moved, divided by the weight of the boat times \(BG\). With \(BG=25\) cm, one tonne pumped from end to end tilts a boat of 2460 tonnes by four degrees. The same thing happens unasked when torpedoes are fired, fuel is burned or the crew runs forward, and the trim is worked out afresh every day.

The other enemy is pressure. At depth \(z\) the hull of radius \(R\) and thickness \(t\) carries a hoop stress \(\sigma=pR/t\), and a circle is the one shape that takes it as pure compression, without bending. Steel with a strength of 550 MPa should then hold to nearly 550 m, if the hull stayed round.

But a thin round shell does not stay round. Long before the steel is at its limit, the plating finds it easier to bend into a pattern of dents, as an empty can does when you squeeze it. The cure is a row of ring frames that hold it circular: the closer they stand, the more lobes the dents must have and the more pressure it takes. With frames every 1.6 m or less, this hull reaches the full strength of its steel; with bulkheads 16 m apart and nothing between, it would fold at about 50 m.""",
 r"""潜水艦の一方の端のタンクから他方の端のタンクへ、わずか数トンの水をポンプで移すと、艦全体が傾きます。水上の船は、広い水線面で傾きに逆らいます。水中にはそれがありません。艦は浮心 \(B\) からぶら下がり、起こす働きをするのは、それより数十 cm 低い所にある重心 \(G\) だけです。

試す：水を移し、次に艦体の輪に切り替えて、フレームの間隔を広げて数を減らし、深く潜ってください。

傾きは、モーメントだけで決まります。\(\tan\theta\) は、移した水のモーメントを、艦の重さと \(BG\) の積で割ったものです。\(BG=25\) cm なら、端から端へ移した 1 トンの水で、2460 トンの艦が 4 度傾きます。魚雷を撃ったとき、燃料を使ったとき、乗員が艦首へ走ったときにも同じことが起こるので、トリムは毎日計算し直されます。

もう 1 つの敵は圧力です。深さ \(z\) で、半径 \(R\)、厚さ \(t\) の艦体には円周応力 \(\sigma=pR/t\) がかかります。円は、それを曲げなしに純粋な圧縮で受けられるただ 1 つの形です。艦体が丸いままなら、強さ 550 MPa の鋼は 550 m 近くまでもつはずです。

ところが、薄い丸い殻は丸いままではいられません。鋼が限界に達するずっと前に、板は曲がってへこみの模様をつくるほうが楽になります。空き缶を握ったときと同じです。対策は、丸く保つリングフレームを並べることです。間隔が狭いほど、へこみの数は多くなければならず、より大きな圧力が必要になります。1.6 m 以下の間隔でフレームを入れると、この艦体は鋼の強さをすべて使えます。16 m おきの隔壁だけで間に何もなければ、約 50 m で折れ曲がってしまいます。""",
 [('Trim','トリム',r"\tan\theta=\frac{w\,\ell}{W\cdot BG}"),
  ('Hoop stress','円周応力',r"\sigma=\frac{pR}{t},\quad p=\rho gz"),
  ('A ring without support','支えのない輪',r"p_c=\frac{E}{4(1-\nu^2)}\Bigl(\frac tR\Bigr)^3"),
  ('Between frames (approximate)','フレームの間（近似）',r"\begin{aligned}p_c&\approx\frac{2.42E}{(1-\nu^2)^{3/4}}\\&\quad\times\frac{(t/2R)^{5/2}}{L/2R-0.45\sqrt{t/2R}}\end{aligned}")],
 r'Moving 2 t forward over 44 m gives a moment of 88 t m; divided by \(2460\times0.25=615\) t m this is \(\tan\theta=0.143\), a tilt of \(8.1^\circ\), which puts the bow 9.9 m deeper than the stern. At 300 m the pressure is \(1025\times9.81\times300=3.02\) MPa and the hoop stress \(3.02\times4/0.04=302\) MPa, 55% of the strength of the steel. But with frames 4 m apart the plating buckles into 8 lobes at 201 m, so the hull has already failed.',
 r'2 t を 44 m 前へ移すと、モーメントは 88 t m です。\(2460\times0.25=615\) t m で割ると \(\tan\theta=0.143\)、傾きは \(8.1^\circ\) で、艦首は艦尾より 9.9 m 深くなります。300 m での圧力は \(1025\times9.81\times300=3.02\) MPa、円周応力は \(3.02\times4/0.04=302\) MPa で、鋼の強さの 55% です。しかしフレームの間隔が 4 m なら、板は 201 m で 8 つのへこみに座屈するので、艦体はすでに壊れています。',
 r'Buckling is computed from the classical equation of von Mises for a perfectly round tube held circular, but free to tilt, at each frame; the figure takes the number of lobes that needs the least pressure. Real hulls are never perfectly round and fail earlier, above all near the crossing of the two curves, and the frames themselves can also collapse. The dents are drawn much enlarged, and the strengths are those of a common hull steel, not of a particular boat.',
 r'座屈は、完全に丸い筒が、フレームの位置で円形に保たれつつ傾きは自由だとする、フォン・ミーゼスの古典的な式で計算し、必要な圧力が最も小さくなるへこみの数を選んでいます。実際の艦体は完全には丸くないので、とくに 2 つの曲線の交点の近くでは、もっと早く壊れます。フレーム自体がつぶれることもあります。へこみは大きく誇張して描いています。鋼の強さは艦体によく使われる鋼の値で、特定の艦のものではありません。',
 'Would steel of twice the strength let a hull with widely spaced frames dive deeper?','フレームの間隔が広い艦体に、強さが 2 倍の鋼を使えば、より深く潜れますか？',
 r'Hardly. Such a hull fails by buckling, which depends on the stiffness \(E\) of the steel and on the shape, not on its strength, and all steels have nearly the same \(E\). Stronger steel pays only once the frames are close enough, or the plating thick enough, for the metal to be the weak point.',
 r'ほとんど変わりません。そのような艦体は座屈で壊れ、座屈は鋼の強さではなく、剛性 \(E\) と形で決まります。\(E\) はどの鋼でもほぼ同じです。強い鋼が役に立つのは、フレームが十分に狭いか板が十分に厚く、金属の強さのほうが弱点になる場合だけです。',
 [c('view','View','表示',0,1,1,0,[['Trim','トリム'],['Ring of hull','艦体の輪']]),p('w',r'Water moved forward \(w\) (t)',r'艦首側へ移した水 \(w\)（t）',-8,8,0.2,2),p('BG',r'Distance \(BG\) (m)',r'距離 \(BG\)（m）',0.1,0.6,0.01,0.25),p('z',r'Depth \(z\) (m)',r'深さ \(z\)（m）',0,900,5,230),p('Lf',r'Spacing of the frames \(L\) (m)',r'フレームの間隔 \(L\)（m）',0.5,16,0.1,4)])])
