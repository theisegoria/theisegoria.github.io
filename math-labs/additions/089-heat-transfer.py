# Addition by hand: heat transfer (exec'd by build.py).
add_expansion('heat-transfer','Heat transfer: conduction, convection, radiation','伝熱：伝導、対流、放射',r"""Thermodynamics says which way heat will go and how much there is to move. It does not say how fast, and how fast is usually the question: how long the pan takes to heat, whether the brake will fade, what the house costs to keep warm.

Heat has three ways to travel. Through matter it is handed from atom to atom, at a rate set by the temperature gradient. A moving fluid carries it away bodily. And every surface radiates, in proportion to the fourth power of its temperature, across empty space.

The three follow different laws and take charge in different circumstances. These experiments take a wall, a cup of tea and a glowing disc to show each one at work.""",r"""熱力学は、熱がどちらへ流れるか、動かせる熱がどれだけあるかを教えます。しかし、どれだけ速く流れるかは教えません。そして、たいていの問いは、その速さについてです。鍋が温まるのにどれだけかかるか、ブレーキが効かなくなるかどうか、家を暖かく保つのにいくらかかるか。

熱が伝わる道は三つあります。物質の中では、熱は原子から原子へと手渡され、その速さは温度の勾配で決まります。動く流体は、熱をそのまま運び去ります。そして、あらゆる面は、温度の 4 乗に比例して、何もない空間を越えて放射します。

この三つは別々の法則に従い、別々の状況で主役になります。ここでの実験では、壁、1 杯の紅茶、光るディスクを使って、それぞれの働きを示します。""",'physics','Temperature and heat, the exponential function','温度と熱、指数関数','J. H. Lienhard IV and J. H. Lienhard V · A Heat Transfer Textbook (free online edition)','https://ahtt.mit.edu/',[
L('wall-conduction','1. Conduction: resistances in a row','1. 伝導：直列に並んだ抵抗',
 r"""Fourier’s law says that heat flows down a temperature gradient at a rate proportional to it, and the constant, the thermal conductivity, is a property of the material. Copper conducts ten thousand times better than mineral wool.

Try: Thicken the mineral wool, then the brick, and compare how much each one slows the heat.

For a flat slab the law turns into something that looks exactly like Ohm’s law: the heat flowing through each square meter is the temperature difference divided by a resistance, the thickness over the conductivity. Layers in a row add their resistances, as resistors in series do, and because the same heat passes through every layer, the temperature drop across each is in proportion to its resistance.

So the profile through a wall is a set of straight lines, steep in the insulator and nearly flat in the brick. The air itself adds two more resistances: a thin, sluggish film clings to each face and must be crossed by conduction.""",
 r"""フーリエの法則によれば、熱は、温度の勾配に比例する割合で、勾配を下る向きに流れます。その定数が熱伝導率で、材料の性質です。銅は、ミネラルウールの 1 万倍よく熱を伝えます。

試す：ミネラルウールを厚くし、次にれんがを厚くして、それぞれが熱の流れをどれだけ抑えるかを比べてください。

平らな板では、この法則は、オームの法則とまったく同じ形になります。1 平方メートルを流れる熱は、温度差を抵抗で割ったもので、抵抗は、厚さを熱伝導率で割ったものです。並んだ層の抵抗は、直列の抵抗器と同じように足し合わされます。同じ熱がすべての層を通るので、各層での温度の低下は、その抵抗に比例します。

そのため、壁の中の温度の分布は、何本かの直線になり、断熱材の中では急で、れんがの中ではほぼ平らです。空気も、さらに二つの抵抗を加えます。それぞれの面には、動きの鈍い薄い膜が付着していて、熱は伝導でそこを越えなければなりません。""",
 [('Fourier’s law','フーリエの法則',r"q=-k\,\frac{\mathrm{d}T}{\mathrm{d}x}"),
  ('Heat through the wall','壁を通る熱',r"q=\frac{T_{\rm in}-T_{\rm out}}{R}"),
  ('Resistances in a row','直列の抵抗',r"R=\frac{1}{h_{\rm in}}+\sum_i\frac{d_i}{k_i}+\frac{1}{h_{\rm out}}")],
 r'A brick wall 215 mm thick, of conductivity 0.7 W/m K, resists with \(0.215/0.7=0.31\) m²K/W, and the air films add \(1/8+1/25=0.165\). With 20 °C inside and 0 °C outside it loses \(20/0.47=42\) W per square meter, and its inner face sits at 14.7 °C. Line it with 100 mm of mineral wool, of conductivity 0.035, and the resistance rises by \(0.1/0.035=2.86\) to 3.33: the loss falls to 6.0 W, a seventh, and the inner face warms to 19.2 °C.',
 r'厚さ 215 mm、熱伝導率 0.7 W/m K のれんがの壁の抵抗は \(0.215/0.7=0.31\) m²K/W で、空気の膜が \(1/8+1/25=0.165\) を加えます。内側が 20 °C、外側が 0 °C のとき、損失は 1 平方メートルあたり \(20/0.47=42\) W で、内側の面は 14.7 °C です。熱伝導率 0.035 のミネラルウールを 100 mm 張ると、抵抗は \(0.1/0.035=2.86\) 増えて 3.33 になります。損失は 7 分の 1 の 6.0 W に下がり、内側の面は 19.2 °C に上がります。',
 r'Steady flow in one direction through a wall with no windows, gaps or studs, with typical handbook values for the surface films. Real walls leak heat through their weakest paths, and damp insulation conducts far better than dry. Nothing here says how long the wall takes to warm, which depends on its heat capacity as well.',
 r'窓、すき間、柱のない壁を、一つの方向に流れる定常の熱の流れです。面の膜には、便覧にある典型的な値を使っています。実際の壁では、熱は最も弱い経路から漏れ、湿った断熱材は、乾いたものよりはるかによく熱を伝えます。壁が温まるのにかかる時間は、熱容量にもよるので、ここでは扱っていません。',
 r'A steel pan and a copper pan of the same thickness sit on the same flame. Why does food scorch in patches in the steel one?',r'同じ厚さの鋼の鍋と銅の鍋が、同じ炎の上にあります。鋼の鍋では、なぜ食べ物がまだらに焦げるのですか。',
 r'Steel conducts heat poorly sideways as well as through. Heat arriving above the flame cannot spread along the base before it reaches the food, so the surface copies the pattern of the burner. Copper, conducting about twenty-five times better than stainless steel, evens it out.',
 r'鋼は、厚さの方向だけでなく、横の方向にも熱を伝えにくい材料です。炎の上に届いた熱は、底に沿って広がる前に食べ物に届くので、表面には、バーナーの模様がそのまま現れます。ステンレス鋼の約 25 倍よく熱を伝える銅は、これをならします。',
 [p('ins','Thickness of mineral wool (mm)','ミネラルウールの厚さ（mm）',0,200,5,100),p('brick','Thickness of brick (mm)','れんがの厚さ（mm）',100,450,5,215),p('tin','Temperature inside (°C)','内側の温度（°C）',15,25,1,20),p('tout','Temperature outside (°C)','外側の温度（°C）',-20,12,1,0)]),
L('newton-cooling','2. Convection: a cooling cup','2. 対流：冷めていくカップ',
 r"""Air warmed by a hot surface expands, rises and is replaced by cooler air, and that circulation carries heat away far faster than still air could conduct it. The details of the flow are complicated, but Newton noticed that the result is simple: the rate of loss is roughly proportional to the temperature difference between the surface and the surroundings.

Try: Raise the heat shed per degree, as a wind would, and compare a small cup with a large one.

The constant of proportionality, the heat transfer coefficient, sums up everything about the flow, from about 10 W per square meter per degree in still air to hundreds in a gale and thousands in boiling water.

A body that loses heat this way, and is small or conductive enough to stay at one temperature throughout, cools along an exponential curve. Its time constant is its heat capacity divided by the product of the coefficient and its surface area. Since capacity goes with volume and loss with area, big things cool slowly.""",
 r"""熱い面で温められた空気は、膨張して上昇し、冷たい空気と入れ替わります。この循環は、動かない空気が伝導で運ぶよりも、はるかに速く熱を運び去ります。流れの詳細は複雑ですが、ニュートンは、結果が単純であることに気づきました。熱を失う割合は、面と周囲の温度差に、ほぼ比例します。

試す：風が当たったときのように 1 度あたりの放熱を大きくし、少ない紅茶と多い紅茶の冷め方を比べてください。

その比例定数が熱伝達率で、流れに関するすべてをまとめた値です。静かな空気では、1 平方メートル、1 度あたり約 10 W、強風では数百、沸騰する水では数千になります。

この形で熱を失い、全体が一つの温度に保たれるほど小さいか、熱を伝えやすい物体は、指数関数の曲線に沿って冷えます。時定数は、熱容量を、熱伝達率と表面積の積で割ったものです。熱容量は体積に、損失は面積に比例するので、大きいものはゆっくり冷えます。""",
 [('Newton’s law of cooling','ニュートンの冷却の法則',r"\begin{aligned}&\frac{\mathrm{d}T}{\mathrm{d}t}=-\frac{hA}{mc}\,(T-T_a)\\&\Longrightarrow\quad T=T_a+(T_0-T_a)\,e^{-t/\tau}\end{aligned}"),
  ('Time constant','時定数',r"\tau=\frac{mc}{hA}")],
 r'A cup holding 250 ml, taken as a cylinder as tall as it is wide, is 68 mm across and has 220 cm² of surface. Shedding 15 W per square meter per degree, tea at 90 °C in a room at 20 °C loses \(15\times0.022\times70=23\) W at first. The time constant is \(1000\times4186\times0.00025/(15\times0.022)=3180\) s, or 53 minutes; the tea reaches 60 °C after \(53\ln(70/40)=30\) minutes and is at 78 °C after ten. A pot of 2 liters, twice as large each way, has twice the time constant.',
 r'250 ml 入るカップを、高さと直径が等しい円柱とすると、直径は 68 mm、表面積は 220 cm² です。1 平方メートル、1 度あたり 15 W を放熱するとき、20 °C の部屋にある 90 °C の紅茶は、最初に \(15\times0.022\times70=23\) W を失います。時定数は \(1000\times4186\times0.00025/(15\times0.022)=3180\) s、つまり 53 分です。紅茶は \(53\ln(70/40)=30\) 分後に 60 °C になり、10 分後には 78 °C です。すべての方向に 2 倍大きい 2 リットルのポットでは、時定数は 2 倍になります。',
 r'Real tea cools considerably faster than this at first, because evaporation from the open surface carries off more heat than convection does, and evaporation is not proportional to temperature difference. The coefficient also changes as the cup cools. The model treats the cup as having no heat capacity of its own and the tea as perfectly stirred.',
 r'実際の紅茶は、最初のうちは、これよりかなり速く冷めます。開いた表面からの蒸発が、対流よりも多くの熱を運び去り、蒸発は温度差に比例しないからです。熱伝達率も、カップが冷えるにつれて変わります。このモデルは、カップ自体に熱容量がなく、紅茶が完全にかき混ぜられているものとしています。',
 r'You want your coffee as hot as possible in five minutes’ time and take milk. Should you add the milk now or just before drinking?',r'5 分後に、できるだけ熱いコーヒーを飲みたいとします。牛乳を入れるなら、今入れるべきですか、飲む直前に入れるべきですか。',
 r'Now. Heat is lost in proportion to how much hotter the coffee is than the room, so cooling it at once with the milk makes it lose less over the five minutes. The same milk added at the end cools coffee that has already given up more heat.',
 r'今です。熱は、コーヒーが部屋よりどれだけ熱いかに比例して失われます。そのため、すぐに牛乳で冷ましておくと、5 分の間に失う熱が少なくなります。同じ牛乳を最後に入れると、すでにより多くの熱を失ったコーヒーを、さらに冷ますことになります。',
 [p('h','Heat shed per m² per degree (W)','1 m²、1 度あたりの放熱（W）',5,100,1,15),p('vol','Volume of tea (ml)','紅茶の体積（ml）',100,2000,50,250),p('t0','Starting temperature (°C)','最初の温度（°C）',40,100,1,90)]),
L('thermal-radiation','3. Radiation: the fourth power','3. 放射：4 乗の法則',
 r"""Every surface above absolute zero emits electromagnetic waves, and needs nothing in between to carry them: this is how the Sun warms the Earth. The power radiated by each square meter rises as the fourth power of absolute temperature, the Stefan-Boltzmann law, scaled by the emissivity, a number between zero for a perfect mirror and one for a perfect absorber.

Try: Raise the surface temperature until the disc begins to glow, and watch how steeply the radiated power climbs.

A surface also absorbs what its surroundings radiate, so the net loss is the difference of two fourth powers. Near room temperature that difference is modest, about as much as still air carries off, which is why a person loses heat about equally both ways.

But doubling the absolute temperature multiplies the radiation by sixteen. The spectrum shifts too. Its peak wavelength is inversely proportional to absolute temperature, Wien’s law, so a body must reach about 500 °C before enough of its radiation reaches the visible for it to glow.""",
 r"""絶対零度より高い温度のあらゆる面は、電磁波を出します。それを運ぶものは、間に何も必要ありません。太陽が地球を暖めるのは、この仕組みによります。1 平方メートルが放射するパワーは、絶対温度の 4 乗に比例して大きくなります。これがシュテファン・ボルツマンの法則で、完全な鏡の 0 から完全な吸収体の 1 までの値を取る放射率が掛かります。

試す：面の温度を上げて、光り始めるところを探し、放射されるパワーがどれだけ急に増えるかを見てください。

面は、周囲が放射するものを吸収もするので、正味の損失は、二つの 4 乗の差になります。室温の近くでは、この差は控えめで、静かな空気が運び去る量と同じくらいです。人が、両方の道でほぼ同じだけ熱を失うのは、このためです。

しかし、絶対温度を 2 倍にすると、放射は 16 倍になります。スペクトルも移ります。ピークの波長は、絶対温度に反比例します。これがウィーンの法則です。そのため、物体が光って見えるほど、放射が可視光に届くには、約 500 °C に達しなければなりません。""",
 [('Net power radiated','正味の放射パワー',r"P=\varepsilon\,\sigma A\,(T^{4}-T_a^{4})"),
  ('Stefan-Boltzmann constant','シュテファン・ボルツマン定数',r"\sigma=5.67\times10^{-8}\ \mathrm{W/m^{2}K^{4}}"),
  ('Wien’s law','ウィーンの法則',r"\lambda_{\rm peak}=\frac{2898\ \mathrm{\mu m\,K}}{T}")],
 r'A surface of 0.1 m² with emissivity 0.8 at 100 °C, in surroundings at 20 °C, radiates \(0.8\times5.67\times10^{-8}\times0.1\times(373^{4}-293^{4})=54\) W, while still air at 10 W/m²K takes 80 W. At 600 °C the air takes 580 W but radiation 2600 W, four and a half times as much, and the spectrum peaks at \(2898/873=3.3\) µm. The two are equal near 190 °C.',
 r'放射率 0.8、面積 0.1 m² の面が 100 °C で、周囲が 20 °C のとき、放射は \(0.8\times5.67\times10^{-8}\times0.1\times(373^{4}-293^{4})=54\) W です。10 W/m²K の静かな空気は、80 W を運びます。600 °C では、空気は 580 W ですが、放射は 4.5 倍の 2600 W で、スペクトルのピークは \(2898/873=3.3\) µm です。二つは、190 °C の付近で等しくなります。',
 r'The surface is gray: one emissivity at every wavelength. Real surfaces differ. Polished metal has a low emissivity that rises with temperature, and white paint, which reflects sunlight, is nearly black in the infrared. The surroundings are taken as large and at one temperature, and the air as still; a spinning brake disc in an airstream sheds several times more by convection.',
 r'面は灰色体、つまり、すべての波長で一つの放射率を持つものとしています。実際の面は違います。磨いた金属の放射率は低く、温度とともに上がります。日光を反射する白い塗料は、赤外線ではほぼ黒です。周囲は広く、一つの温度にあるものとし、空気は静かであるものとしています。気流の中で回るブレーキディスクは、対流によって、その数倍の熱を逃がします。',
 r'A vacuum flask has a gap with no air in it, and the walls facing the gap are silvered. What is each feature for?',r'魔法瓶には、空気のないすき間があり、すき間に面した壁は銀色に仕上げられています。それぞれ、何のためですか。',
 r'The vacuum removes conduction and convection across the gap, since there is nothing to conduct or to flow. Radiation crosses a vacuum freely, so the walls are silvered to give them a very low emissivity, which cuts the one remaining path.',
 r'真空は、すき間を横切る伝導と対流をなくします。伝えるものも、流れるものもないからです。放射は真空を自由に越えるので、壁を銀色にして放射率をごく低くし、残った一つの道を断ちます。',
 [p('temp','Surface temperature (°C)','面の温度（°C）',30,1200,10,600),p('eps','Emissivity','放射率',0.05,1,0.05,0.8)])])
