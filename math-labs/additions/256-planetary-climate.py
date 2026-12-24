# Addition by hand: Planetary climate (exec'd by build.py). All three labs are 3D.
add_expansion('planetary-climate','Planetary climate: sunlight in, heat out','惑星の気候：入る日射と出る熱',r"""A planet hangs in empty space, so it can gain or lose heat in only one way, by radiation. Sunlight comes in on one side. Infrared goes out on all sides. If more comes in than goes out, the planet warms, and a warmer planet shines more brightly in the infrared, until the two streams match again.

That one sentence fixes the temperature of every planet, once three things are known: how far it is from the Sun, how much sunlight it throws back, and how hard its air makes it for infrared to get out. For the Earth the sum comes to \(255\) kelvin without an atmosphere, well below freezing. The real surface averages \(288\). The difference is the greenhouse effect.

Air that lets sunlight through but absorbs infrared does not trap heat like a lid. It moves the place from which infrared finally escapes up to a height where the air is colder and shines more faintly. The ground below then has to be warmer to push the same power out to space.

Climate is steady only as long as its feedbacks allow. Ice is white: a colder planet has more of it, reflects more sunlight, and grows colder still. In a simple model this lets the whole Earth freeze over, and rocks suggest that this has happened.

The experiments balance a planet’s energy by hand, look for the height that infrared escapes from as carbon dioxide is added, and push the edge of the ice to find the point of no return.""",r"""惑星は何もない空間に浮かんでいるので、熱を得たり失ったりする方法は放射しかありません。日射は一方の側から入ります。赤外線はあらゆる方向へ出ていきます。入る方が多ければ惑星は温まり、温まった惑星はより強く赤外線を出し、やがて 2 つの流れは再びつり合います。

この一文だけで、どの惑星の温度も決まります。必要なのは 3 つです。太陽からの距離、日射をはね返す割合、そして大気が赤外線の出口をどれだけふさぐかです。地球では、大気がなければ \(255\) ケルビンとなり、氷点をはるかに下回ります。実際の地表の平均は \(288\) ケルビンです。この差が温室効果です。

日射を通し赤外線を吸収する空気は、ふたのように熱を閉じ込めるわけではありません。赤外線が最後に逃げ出す場所を、冷たくて放射の弱い高いところへ移すのです。すると、同じだけの熱を宇宙へ押し出すために、下の地面はより暖かくならなければなりません。

気候が安定でいられるかどうかは、フィードバックしだいです。氷は白いので、冷えた惑星では氷が増え、より多くの日射をはね返し、さらに冷えます。簡単なモデルでは、これによって地球全体が凍りつくことがあり、岩石はそれが実際に起きたことを示しています。

ここでの実験では、惑星のエネルギー収支を手で合わせ、二酸化炭素を増やしながら赤外線が逃げ出す高さを探し、氷の縁を押して引き返せなくなる点を見つけます。""",'physics','Heat radiation and the Stefan-Boltzmann law; absorption and optical depth; pressure and temperature in the atmosphere; stability of an equilibrium','熱放射とシュテファン・ボルツマンの法則、吸収と光学的厚さ、大気の気圧と温度、つり合いの安定性','R. T. Pierrehumbert · Infrared radiation and planetary temperature (Physics Today, January 2011)','https://geosci.uchicago.edu/~rtp1/papers/PhysTodayRT2011.pdf',[
L('pc-balance','1. Energy balance: the temperature of a planet','1. エネルギー収支：惑星の温度',
 r"""Sunlight reaching the Earth’s distance carries \(1361\) watts through every square meter that faces it. The planet blocks a disc of area \(\pi R^2\), but its whole surface is four times as large, so the average over the globe is a quarter of that. A part \(a\), the albedo, is thrown back by clouds, ice and sand.

Try: Drag the gold point on the left graph to 350 K, let go, and watch the planet cool back.

What is absorbed has to leave again as infrared. A surface at temperature \(T\) radiates \(\sigma T^4\), and if the air keeps a fraction \(g\) of that from reaching space, the outflow is \((1-g)\,\sigma T^4\). Where the rising curve crosses the level line of the absorbed sunlight, the planet is in balance.

The balance is stable. Heat the planet and it loses more than it gains; cool it and it gains more than it loses. The return takes a couple of years here, because warming fifty meters of ocean takes that long.

Distance matters less than one might think. Going from the Earth to Mars cuts the sunlight by more than half, but the temperature only by the square root of the distance, about a fifth. Venus shows what matters more. It throws back three quarters of its sunlight and absorbs less than the Earth does, and yet its surface is hot enough to melt lead, because its thick carbon dioxide lets out only about one part in a hundred of the infrared from the ground.""",
 r"""地球の距離に届く日射は、正面を向いた 1 平方メートルあたり \(1361\) ワットを運びます。惑星がさえぎるのは面積 \(\pi R^2\) の円ですが、表面全体はその 4 倍あるので、地球全体の平均はその 4 分の 1 です。そのうち割合 \(a\)、つまりアルベドの分は、雲や氷や砂がはね返します。

試す：左のグラフの金色の点を 350 K まで動かして放し、惑星が冷えて戻る様子を見てください。

吸収された熱は、赤外線として出ていかなければなりません。温度 \(T\) の面は \(\sigma T^4\) を放射し、空気がそのうち割合 \(g\) を宇宙へ出さなければ、出ていくのは \((1-g)\,\sigma T^4\) です。この右上がりの曲線が、吸収される日射の水平な線と交わるところで、惑星はつり合います。

このつり合いは安定です。温めれば出る方が多くなり、冷やせば入る方が多くなります。ここでは戻るのに数年かかります。深さ 50 メートルの海を温めるのに、それだけの時間が必要だからです。

距離の影響は、思うほど大きくありません。地球から火星へ行くと日射は半分以下になりますが、温度は距離の平方根に従うので、下がるのは約 5 分の 1 です。もっと大事なものを示すのが金星です。金星は日射の 4 分の 3 をはね返し、吸収する量は地球より少ないのに、地表は鉛が溶けるほど熱くなっています。厚い二酸化炭素が、地面の赤外線の約 100 分の 1 しか外へ出さないからです。""",
 [('Sunlight absorbed','吸収される日射',r"F_{\text{in}}=\frac{S_0}{d^2}\,\frac{1-a}{4}"),
  ('Infrared to space','宇宙へ出る赤外線',r"F_{\text{out}}=(1-g)\,\sigma T^4"),
  ('Balance temperature','つり合う温度',r"T=\left[\frac{S_0(1-a)}{4\sigma(1-g)\,d^2}\right]^{1/4}"),
  ('Return to balance','つり合いへの戻り方',r"C\,\frac{dT}{dt}=F_{\text{in}}-F_{\text{out}}")],
 r"For the Earth \(a=0.30\) and \(F_{\text{in}}=1361\times0.70/4=238\ \mathrm{W/m^2}\). With \(g=0\) the balance is at \((238/5.67\times10^{-8})^{1/4}=255\) K. The surface at \(288\) K radiates \(390\ \mathrm{W/m^2}\), so \(g=1-238/390=0.39\). For Venus, \(d=0.723\), \(a=0.76\) and \(737\) K, only \(156\ \mathrm{W/m^2}\) is absorbed while the ground radiates \(16\,700\), which gives \(g=0.99\).",
 r"地球では \(a=0.30\)、\(F_{\text{in}}=1361\times0.70/4=238\ \mathrm{W/m^2}\) です。\(g=0\) なら、\((238/5.67\times10^{-8})^{1/4}=255\) K でつり合います。\(288\) K の地表は \(390\ \mathrm{W/m^2}\) を放射するので、\(g=1-238/390=0.39\) です。金星（\(d=0.723\)、\(a=0.76\)、\(737\) K）が吸収するのは \(156\ \mathrm{W/m^2}\) だけですが、地面は \(16\,700\) を放射しており、\(g=0.99\) となります。",
 r"The model has one temperature for the whole planet, which suits a world with a thick atmosphere or a fast spin; on the Moon, day and night differ by hundreds of kelvin. The albedo and \(g\) are set by hand here, while on a real planet both depend on the temperature through ice, clouds and water vapor. The bead streams keep the right proportions of absorbed, reflected and emitted energy, but their number grows less than in proportion to the sunlight.",
 r"このモデルでは惑星全体の温度は 1 つだけです。厚い大気をもつか、速く自転する惑星には合いますが、月では昼と夜で数百ケルビンも違います。ここではアルベドと \(g\) を手で決めていますが、実際の惑星では、どちらも氷や雲や水蒸気を通じて温度に左右されます。粒の流れは、吸収、反射、放射の割合を正しく保っていますが、粒の数の増え方は日射の増え方より緩やかにしています。",
 'Why does the size of a planet not appear in its balance temperature?','つり合う温度に、惑星の大きさが現れないのはなぜですか？',
 r"The sunlight it catches grows with its cross-section \(\pi R^2\) and the infrared it emits with its surface \(4\pi R^2\). The ratio of the two is \(1/4\) for any radius, so \(R\) cancels.",
 r"受け止める日射は断面積 \(\pi R^2\) に、放射する赤外線は表面積 \(4\pi R^2\) に比例します。その比は半径によらず \(1/4\) なので、\(R\) は消えます。",
 [p('d','Distance from the Sun (AU)','太陽からの距離（天文単位）',0.3,3,0.01,1),p('a',r'Albedo \(a\)',r'アルベド \(a\)',0,0.9,0.01,0.3),p('g',r'Greenhouse share \(g\)',r'温室効果の割合 \(g\)',0,0.99,0.005,0.39)]),
L('pc-emission-height','2. The emission height: why more CO₂ still warms','2. 放射高度：CO₂ が増えるとまだ温まる理由',
 r"""There is an old objection to global warming. Carbon dioxide absorbs infrared near a wavenumber of \(667\ \mathrm{cm^{-1}}\), a wavelength of 15 micrometers, and there it already absorbs so well that none of the light from the ground gets through. How could adding more make any difference?

Try: Move the wavenumber from 667 to 730, then double the CO₂ in each place and compare.

Follow the infrared upward. In dense air a photon travels a short way, is absorbed, and the air it warmed sends out another. Higher up the air thins, and at some height the photon has an even chance to leave for good. What a satellite sees at that wavenumber is the glow of the air at that height, not of the ground.

Air cools by \(6.5\) kelvin for each kilometer. Adding carbon dioxide moves the escape height up, into colder air that glows more faintly. Less heat leaves, though the sunlight coming in is the same, and the planet warms until the balance is restored.

At the center of the band the escape height is already in the stratosphere, where the air gets no colder with height, and there extra gas indeed changes nothing. But the band has flanks, where the absorption falls off step by step. Each doubling pushes the opaque part outward by the same distance on both sides, about seven units of wavenumber. That is why equal doublings hold back equal amounts of heat, close to \(4\ \mathrm{W/m^2}\) each.""",
 r"""地球温暖化には、昔からの反論があります。二酸化炭素は波数 \(667\ \mathrm{cm^{-1}}\)、波長 15 マイクロメートルのあたりで赤外線を吸収しますが、そこではすでに吸収が強く、地面からの光はまったく通り抜けられません。それなら、さらに増やしても何も変わらないのではないか、というものです。

試す：波数を 667 から 730 に動かし、それぞれの場所で CO₂ を 2 倍にして比べてください。

赤外線を上へたどってみましょう。濃い空気の中では、光子は少し進むと吸収され、温まった空気が別の光子を出します。上へ行くほど空気は薄くなり、ある高さで、光子が二度と戻らず出ていける見込みが十分に高くなります。人工衛星がその波数で見ているのは、地面ではなく、その高さの空気の輝きです。

空気は 1 キロメートルごとに \(6.5\) ケルビン冷えます。二酸化炭素を加えると逃げ出す高さが上がり、より冷たく放射の弱い空気に移ります。入る日射は同じなのに出ていく熱が減るので、惑星はつり合いを取り戻すまで温まります。

吸収帯の中心では、逃げ出す高さはすでに成層圏にあり、高くなっても空気は冷えません。そこでは、ガスを増やしても確かに何も変わりません。しかし吸収帯には、吸収がしだいに弱くなる両側の部分があります。2 倍になるたびに、不透明な部分は両側へ同じ幅、波数にして約 7 ずつ広がります。だから 2 倍にするたびに同じ量、約 \(4\ \mathrm{W/m^2}\) の熱が引き止められるのです。""",
 [('Optical depth above pressure p','気圧 p より上の光学的厚さ',r"\tau_\nu(p)\propto C\,e^{-|\nu-\nu_0|/\ell}\,p^2"),
  ('Escape height','逃げ出す高さ',r"\tau_\nu(p_{\text{esc}})=1"),
  ('Infrared to space','宇宙へ出る赤外線',r"F_\nu\approx\pi B_\nu\big(T(p_{\text{esc}})\big)"),
  ('Heat held back per doubling','2 倍ごとに引き止められる熱',r"\begin{aligned}\Delta F&\approx2\,\ell\ln2\\&\quad{}\times\pi\,[B_{\nu_0}(T_s)-B_{\nu_0}(T_t)]\end{aligned}")],
 r"With \(\ell=10.2\ \mathrm{cm^{-1}}\) each doubling widens the opaque band by \(\ell\ln2=7.1\ \mathrm{cm^{-1}}\) on each side. Per \(\mathrm{cm^{-1}}\) a surface at \(288\) K sends out \(0.41\ \mathrm{W/m^2}\) there and the lower stratosphere at \(217\) K only \(0.13\). So \(\Delta F\approx2\times7.1\times0.28\approx4\ \mathrm{W/m^2}\); summing over the whole band gives \(3.9\). At \(730\ \mathrm{cm^{-1}}\) the escape height rises from \(6.2\) km at \(280\) ppm to \(8.6\) km at \(560\), and the air there is \(16\) K colder.",
 r"\(\ell=10.2\ \mathrm{cm^{-1}}\) なら、2 倍ごとに不透明な帯は両側へ \(\ell\ln2=7.1\ \mathrm{cm^{-1}}\) ずつ広がります。そこでは \(1\ \mathrm{cm^{-1}}\) あたり、\(288\) K の地表は \(0.41\ \mathrm{W/m^2}\)、\(217\) K の成層圏下部は \(0.13\) しか出しません。よって \(\Delta F\approx2\times7.1\times0.28\approx4\ \mathrm{W/m^2}\) で、帯全体を足し合わせると \(3.9\) です。\(730\ \mathrm{cm^{-1}}\) では、逃げ出す高さが \(280\) ppm の \(6.2\) km から \(560\) ppm の \(8.6\) km へ上がり、そこの空気は \(16\) K 冷たくなります。",
 r"The spectrum is smoothed: the real band is made of tens of thousands of narrow lines, and its strength falls off only on average like an exponential. The air is a dry, cloudless standard atmosphere, with a stratosphere that does not warm with height. Water vapor and clouds cover part of the band and lower the figure in the real world, while other effects raise it. The warming quoted is for the surface and air shifting together with nothing else changing; feedbacks, water vapor above all, roughly double or triple it.",
 r"スペクトルはならしてあります。実際の吸収帯は何万本もの細い線でできていて、その強さは平均として指数関数的に弱まるだけです。空気は乾いた雲のない標準大気で、成層圏の温度は高さによらないとしています。現実には、水蒸気と雲が帯の一部を覆ってこの値を下げ、ほかの効果が上げます。示した昇温は、地表と空気が一緒に温まり、ほかに何も変わらない場合の値です。水蒸気をはじめとするフィードバックが、これをおよそ 2 倍から 3 倍にします。",
 'If the center of the CO₂ band is saturated, where does the extra warming come from?','CO₂ の吸収帯の中心が飽和しているなら、追加の温暖化はどこから来るのですか？',
 r"From the flanks. There the escape height lies in the troposphere, which cools with height. More gas raises it into colder air, so the emission falls. In the center the escape height is in the stratosphere and moving it up brings no colder air.",
 r"両側の部分からです。そこでは逃げ出す高さが、上ほど冷たい対流圏にあります。ガスが増えるとその高さがより冷たい空気へ上がり、放射が弱まります。中心では逃げ出す高さが成層圏にあり、上がっても空気は冷たくなりません。",
 [p('lc',r'\(\log_2(\mathrm{CO_2}/280\ \mathrm{ppm})\)',r'\(\log_2(\mathrm{CO_2}/280\ \mathrm{ppm})\)',-2,4,0.1,1),p('nu',r'Wavenumber \(\nu\) (\(\mathrm{cm^{-1}}\))',r'波数 \(\nu\)（\(\mathrm{cm^{-1}}\)）',560,790,1,730)]),
L('pc-ice-albedo','3. Ice and albedo: the planet that could freeze over','3. 氷とアルベド：凍りつくかもしれない惑星',
 r"""Dark sea throws back about a third of the sunlight in this model, ice about two thirds. So ice looks after itself: where it spreads, the ground absorbs less, cools, and invites more ice.

Try: Drag the ice edge down to 20 degrees and let go. Then try 10.

What holds it in check is the shape of the globe. The tropics get more sunlight than the poles, and winds and currents carry warmth from one to the other. In Budyko’s model of 1969 each latitude gains its share of sunlight, loses infrared in proportion to its temperature, and trades heat with the rest of the planet. Ice covers everything colder than \(-10\) °C.

At today’s sunlight the model settles with ice down to about \(72\) degrees, close to what the Earth has. Push the edge a little and it returns. But push it past \(14\) degrees and it runs away to the equator. The dashed curve marks this watershed: states that balance, but only like a pencil on its point.

Now dim the Sun slowly. The ice creeps toward the equator, down to \(38\) degrees when the Sun is five percent weaker, and there the two curves meet and end. One step further and no balance with open water is left. The planet freezes over in one go. Turning the Sun back up does not undo this, because a white planet needs about ten percent more sunlight than ours before the equator thaws. Which climate you get depends on where you came from.""",
 r"""このモデルでは、暗い海は日射の約 3 分の 1 を、氷は約 3 分の 2 をはね返します。だから氷は自分で自分を守ります。氷が広がると地面の吸収する熱が減って冷え、さらに氷を呼び込みます。

試す：氷の縁を 20 度までドラッグして放してください。次に 10 度で試してください。

これに歯止めをかけるのが、地球の丸さです。熱帯は極より多くの日射を受け、風と海流がその熱を運びます。1969 年のブディコのモデルでは、各緯度が日射の取り分を受け取り、気温に応じて赤外線を失い、惑星のほかの部分と熱をやりとりします。\(-10\) °C より冷たいところはすべて氷に覆われます。

現在の日射では、氷は約 \(72\) 度まで広がって落ち着き、実際の地球に近い状態になります。縁を少し押しても戻ります。しかし \(14\) 度を越えて押すと、赤道まで一気に広がります。破線の曲線がこの分かれ目です。つり合ってはいますが、先端で立つ鉛筆のような状態です。

次に、太陽をゆっくり暗くします。氷は赤道へ向かって進み、太陽が 5% 弱くなったとき \(38\) 度に達し、そこで 2 本の曲線が出会って終わります。もう一歩進むと、開いた海のあるつり合いはなくなり、惑星は一気に凍りつきます。太陽を元に戻しても元には戻りません。白い惑星の赤道が溶けるには、現在より約 10% 強い日射が必要だからです。どの気候になるかは、どこから来たかによります。""",
 [('Balance at each latitude','各緯度の収支',r"\begin{aligned}Qs(y)\,(1-\alpha)&=A+BT\\&\quad{}+C\,(T-\bar T)\end{aligned}"),
  ('Sunlight by latitude','緯度ごとの日射',r"\begin{aligned}s(y)&=1-0.241\,(3y^2-1),\\y&=\sin(\text{latitude})\end{aligned}"),
  ('Ice edge','氷の縁',r"T(y_{\text{ice}})=-10\,^\circ\mathrm C"),
  ('Movement of the edge','縁の動き',r"\frac{dy_{\text{ice}}}{dt}=\varepsilon\,\big[T(y_{\text{ice}})+10\big]")],
 r"The model uses \(Q=343\), \(A=202\ \mathrm{W/m^2}\), \(B=1.9\) and \(C=3.04\ \mathrm{W/m^2}\) per °C, and albedos \(0.32\) and \(0.62\). The global mean is \(\bar T=(\text{absorbed}-A)/B\). For a planet without ice that is \((343\times0.68-202)/1.9=16.4\) °C; for a snowball it is \((343\times0.38-202)/1.9=-37.7\) °C. Between them, with ice down to \(72\) degrees, the mean is \(14.9\) °C.",
 r"モデルでは \(Q=343\)、\(A=202\ \mathrm{W/m^2}\)、\(B=1.9\)、\(C=3.04\)（1 °C あたり \(\mathrm{W/m^2}\)）、アルベド \(0.32\) と \(0.62\) を使います。全球平均は \(\bar T=(\text{吸収}-A)/B\) です。氷のない惑星では \((343\times0.68-202)/1.9=16.4\) °C、全球凍結では \((343\times0.38-202)/1.9=-37.7\) °C です。その間の、\(72\) 度まで氷がある状態では、平均は \(14.9\) °C です。",
 r"The model has no continents, clouds, seasons or carbon cycle, and its thresholds are not forecasts. More detailed models need a dimmer Sun or much less carbon dioxide to freeze the Earth. The strength of today’s Sun is not about to change by percents in any human time; for the snowball episodes of some 700 million years ago, when the Sun was about six percent weaker, volcanoes are thought to have ended them by building up carbon dioxide. The speed of the ice edge is schematic.",
 r"このモデルには大陸も雲も季節も炭素循環もなく、しきい値は予測ではありません。より詳しいモデルで地球を凍らせるには、もっと暗い太陽か、はるかに少ない二酸化炭素が必要です。今の太陽の強さが、人間の時間のうちに何 % も変わることはありません。約 7 億年前、太陽が約 6% 弱かったころの全球凍結は、火山が二酸化炭素をためることで終わったと考えられています。氷の縁の動く速さは模式的なものです。",
 'Why does the planet stay frozen when the Sun returns to its old strength?','太陽が元の強さに戻っても、惑星が凍ったままなのはなぜですか？',
 r"The balance depends on what the surface absorbs, not only on what the Sun sends. A frozen planet reflects \(62\%\) instead of \(32\%\), so at the same sunlight it absorbs far less and its equator stays well below \(-10\) °C. Two stable states exist side by side, and the history picks one.",
 r"収支を決めるのは太陽が送る量だけでなく、地表が吸収する量です。凍った惑星は \(32\%\) ではなく \(62\%\) をはね返すので、同じ日射でも吸収する量がはるかに少なく、赤道は \(-10\) °C を大きく下回ったままです。2 つの安定な状態が並んで存在し、どちらになるかは履歴が決めます。",
 [p('q','Strength of the Sun (today = 1)','太陽の強さ（現在 = 1）',0.9,1.15,0.002,1),p('lat','Start with the ice edge at latitude (°)','氷の縁の出発点（緯度、°）',0,90,1,60)])])
