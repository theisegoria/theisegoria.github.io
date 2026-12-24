# Addition by hand: the microwave oven (exec'd by build.py). Lab 1 is 3D.
add_expansion('microwave-ovens','Microwave ovens: standing waves in a steel box','電子レンジ：鋼の箱の中の定在波',r"""A microwave oven heats food with radio waves 12 centimeters long, made by a vacuum tube invented for wartime radar and poured into a closed metal box. Three pieces of physics decide how it behaves.

Waves trapped in a box settle into fixed patterns with hot and cold places a few centimeters apart, which is why the plate turns. Water absorbs these waves because its molecules try to turn with the field and cannot quite keep up, and the frequency is chosen not to heat water as fast as possible but to let the waves reach a centimeter or two inside.

And the tube that makes the waves, the magnetron, works by bending electrons into circles with a magnet so that they brush past a ring of resonant cavities. These experiments map the pattern in the box, follow the waves into water, and steer an electron.""",r"""電子レンジは、長さ 12 センチメートルの電波で食品を温めます。電波は、戦時中のレーダーのために発明された真空管で作られ、閉じた金属の箱に注ぎ込まれます。そのふるまいを決める物理は三つあります。

箱に閉じ込められた波は、熱い場所と冷たい場所が数センチメートル間隔で並ぶ決まった模様に落ち着きます。皿が回るのはそのためです。水がこの波を吸収するのは、水の分子が電場に合わせて向きを変えようとして、わずかについていけないからです。周波数は、水をできるだけ速く温めるようにではなく、波が 1 から 2 センチメートル内側まで届くように選ばれています。

そして波を作る管、マグネトロンは、磁石で電子を円を描くように曲げ、共振する空洞の輪のそばをかすめさせることで働きます。ここでの実験では、箱の中の模様を調べ、波が水に入っていく様子を追い、電子の進路を操ります。""",'engineering','Standing waves, complex numbers, motion of a charge in electric and magnetic fields','定在波、複素数、電場と磁場の中の電荷の運動','M. Vollmer · Physics of the microwave oven (Physics Education, 2004)','https://doi.org/10.1088/0031-9120/39/1/006',[
L('cavity-modes','1. The cavity: hot and cold spots','1. 庫内：熱い点と冷たい点',
 r"""A wave bouncing between two metal walls adds to its own reflection, and the sum stands still: fixed places where the field is always zero, and between them places where it swings hardest. For this to work the distance between the walls must hold a whole number of half-wavelengths.

Try: Choose a standing pattern with the turntable stopped, then set it turning and compare how evenly the food heats.

A box has three pairs of walls, so each standing pattern is labeled by three whole numbers, and it can exist only at the one frequency that fits all three. An oven 33 cm square and 21 cm high has several such patterns within a few tens of megahertz of the magnetron’s 2.45 GHz.

Food heats in proportion to the square of the field, so each pattern is a grid of hot spots roughly six to eleven centimeters apart with cold lines between. A turntable carries the food through the grid; each point then receives the average of the pattern round a circle.""",
 r"""2 枚の金属の壁の間を往復する波は、自分の反射波と重なり、その和は動かなくなります。電場が常に 0 の場所と、その間で最も大きく振れる場所が、決まった位置にできます。これが成り立つには、壁の間の距離に半波長がちょうど整数個入らなければなりません。

試す：ターンテーブルを止めて定在波の模様を選び、次に回転させて、食品の温まり方がどれだけ均一になるかを比べてください。

箱には 3 組の壁があるので、定在波の模様は三つの整数で区別され、三つすべてに合う一つの周波数でだけ存在できます。33 cm 四方、高さ 21 cm のレンジには、マグネトロンの 2.45 GHz から数十メガヘルツ以内に、そのような模様がいくつかあります。

食品は電場の 2 乗に比例して温まるので、それぞれの模様は、約 6 から 11 センチメートル間隔で熱い点が並び、その間に冷たい線が走る格子になります。ターンテーブルは食品をこの格子の中で動かします。すると各点は、円に沿った模様の平均を受け取ります。""",
 [('Frequency of a pattern','模様の周波数',r"f_{mnp}=\frac{c}{2}\sqrt{\Bigl(\frac{m}{a}\Bigr)^{2}+\Bigl(\frac{n}{b}\Bigr)^{2}+\Bigl(\frac{p}{d}\Bigr)^{2}}"),
  ('Heating pattern','加熱の模様',r"\text{heating}\propto\sin^{2}\frac{m\pi x}{a}\,\sin^{2}\frac{n\pi y}{b}"),
  ('Wavelength','波長',r"\lambda_0=\frac{c}{f}=12.2\ \mathrm{cm}")],
 r'In a box of \(0.33\times0.33\times0.21\) m the pattern with 3, 3 and 2 half-waves has \(f=\tfrac{c}{2}\sqrt{(3/0.33)^2+(3/0.33)^2+(2/0.21)^2}=2.398\) GHz, and its hot spots are 11 cm apart. The pattern 2, 5, 0 lies at 2.446 GHz, and eight patterns fall within 60 MHz of 2.45 GHz. For the 3, 3 pattern with the plate stopped the coldest point gets nothing; turning, the center still gets full heat while a ring 5.5 cm out gets under 2 per cent.',
 r'\(0.33\times0.33\times0.21\) m の箱で、半波長が 3、3、2 個入る模様の周波数は \(f=\tfrac{c}{2}\sqrt{(3/0.33)^2+(3/0.33)^2+(2/0.21)^2}=2.398\) GHz で、熱い点の間隔は 11 cm です。2、5、0 の模様は 2.446 GHz にあり、2.45 GHz から 60 MHz 以内には 8 個の模様があります。3、3 の模様で皿を止めると、最も冷たい点はまったく温まりません。回転させても、中心は最大の加熱を受け続け、5.5 cm 離れた輪は 2 % に届きません。',
 r'One pattern is shown at a time, in an empty box. A real oven excites several at once, the food itself shifts and damps them, and heat spreads through the food by conduction, so real heating is more even than any single pattern here. The oven is a generic design with representative dimensions.',
 r'ここでは、空の箱の中の模様を一度に一つだけ示しています。実際のレンジは複数の模様を同時に励起し、食品自体が模様をずらして弱め、熱は伝導で食品の中に広がります。そのため実際の加熱は、ここでのどの模様よりも均一です。レンジは、代表的な寸法をもつ一般的な設計です。',
 'Why does the plate in a microwave oven turn?','電子レンジの皿が回るのはなぜですか？',
 r'The waves in the box form a fixed pattern of hot and cold places a few centimeters apart. Food left still would cook in spots and stay cold between them. Turning carries each part through hot and cold places in turn, so it receives something nearer the average.',
 r'箱の中の波は、熱い場所と冷たい場所が数センチメートル間隔で並ぶ、動かない模様を作ります。食品を止めたままにすると、点々と加熱され、その間は冷たいままです。回転させると、食品の各部分が熱い場所と冷たい場所を順に通るので、平均に近い加熱を受けます。',
 [c('mode','Standing pattern (half-waves across, deep, high)','定在波の模様（横、奥行き、高さの半波長の数）',0,4,1,0,[['3, 3, 2','3, 3, 2'],['2, 5, 0','2, 5, 0'],['1, 5, 1','1, 5, 1'],['2, 4, 2','2, 4, 2'],['5, 2, 0','5, 2, 0']]),c('turn','Turntable','ターンテーブル',0,1,1,1,[['stopped','停止'],['turning','回転']])]),
L('dielectric-heating','2. Why water heats','2. 水が温まる理由',
 r"""A water molecule is slightly positive at one end and negative at the other, so an electric field twists it into line. In liquid water each molecule is held by its neighbors and takes about eight millionths of a millionth of a second to turn.

Try: Move the frequency toward 20 GHz to find the greatest loss, and warm the water to see the waves reach deeper.

A field that reverses much more slowly than that is followed easily, and the water just stores and returns the energy. A field that reverses much faster is not followed at all. In between, the molecules turn but lag, the field does work against the drag, and that work becomes heat.

The loss is greatest near 20 GHz. An oven runs at an eighth of that, where water absorbs only moderately, so that the waves are not used up in the first millimeters. How far they reach is the penetration depth, and it grows as the water warms and its molecules turn more freely.""",
 r"""水の分子は、一方の端がわずかに正、もう一方が負に帯電しているので、電場はそれをねじって向きをそろえようとします。液体の水では、分子は周りの分子に引き留められていて、向きを変えるのに 1 兆分の 8 秒ほどかかります。

試す：周波数を 20 GHz に近づけて、損失が最大になるところを探してください。水を温めると、波はより深くまで届きます。

それよりずっとゆっくり反転する電場には楽についていけるので、水はエネルギーを蓄えて返すだけです。ずっと速く反転する電場には、まったくついていけません。その中間では、分子は向きを変えますが遅れ、電場は抵抗に逆らって仕事をし、その仕事が熱になります。

損失は 20 GHz 付近で最大です。レンジはその 8 分の 1 の周波数で動作します。そこでは水の吸収はほどほどなので、波が最初の数ミリメートルで使い切られることはありません。波がどこまで届くかを表すのが浸透深さで、水が温まって分子が動きやすくなるほど深くなります。""",
 [('Response of water','水の応答',r"\varepsilon(\omega)=\varepsilon_\infty+\frac{\varepsilon_s-\varepsilon_\infty}{1+i\omega\tau}"),
  ('Heat per unit volume','単位体積あたりの発熱',r"p=2\pi f\,\varepsilon_0\,\varepsilon''\,E^{2}"),
  ('Penetration depth','浸透深さ',r"\delta=\frac{\lambda_0}{2\pi\sqrt{2\varepsilon'\bigl(\sqrt{1+(\varepsilon''/\varepsilon')^{2}}-1\bigr)}}")],
 r'For water at 25 °C, \(\varepsilon_s=78.3\), \(\varepsilon_\infty=5.2\) and \(\tau=8.3\) ps. At 2.45 GHz that gives \(\varepsilon^{\prime}=77.1\) and \(\varepsilon^{\prime\prime}=9.2\): the wavelength inside the water is \(12.2/\sqrt{77.1}=1.4\) cm and the power falls to 37 per cent in 1.9 cm. At 5 °C the depth is 1.1 cm and at 80 °C, 5.8 cm. At the frequency of greatest loss, 19 GHz, \(\varepsilon^{\prime\prime}=36.5\) and the depth is half a millimeter. In ice the depth at 2.45 GHz is nearly 12 m. Heating 250 g of water by 60 K at 800 W, with 90 per cent absorbed, takes 87 s.',
 r'25 °C の水では、\(\varepsilon_s=78.3\)、\(\varepsilon_\infty=5.2\)、\(\tau=8.3\) ps です。2.45 GHz では \(\varepsilon^{\prime}=77.1\)、\(\varepsilon^{\prime\prime}=9.2\) となり、水の中の波長は \(12.2/\sqrt{77.1}=1.4\) cm、パワーは 1.9 cm で 37 % に下がります。5 °C では深さは 1.1 cm、80 °C では 5.8 cm です。損失が最大になる 19 GHz では、\(\varepsilon^{\prime\prime}=36.5\) で、深さは 0.5 ミリメートルです。氷では、2.45 GHz での深さは 12 m 近くになります。250 g の水を 800 W で 60 K 温めるには、90 % が吸収されるとして 87 秒かかります。',
 r'Pure water with a single relaxation time is a good model up to tens of gigahertz. Food also contains salts, whose moving ions add loss at low frequencies, and fats and sugars that absorb less. The widespread statement that 2.45 GHz is a resonance of the water molecule is wrong: it lies far below the peak and was chosen for depth and for an available radio band.',
 r'緩和時間が一つの純水というモデルは、数十ギガヘルツまでよく合います。食品には塩分も含まれ、動くイオンが低い周波数での損失を加えます。脂肪や糖は吸収が小さくなります。2.45 GHz が水分子の共鳴だという広く知られた説明は誤りです。この周波数は損失の頂上よりずっと低く、浸透の深さと、使える電波の帯域から選ばれました。',
 'Why do microwave ovens not use the frequency that heats water fastest?','電子レンジが、水を最も速く温める周波数を使わないのはなぜですか？',
 r'At that frequency, near 20 GHz, water absorbs so strongly that the waves are used up within about a millimeter of the surface, and the inside of the food would be heated only by slow conduction. At 2.45 GHz absorption is weaker, so the waves deposit their energy through the first few centimeters.',
 r'その周波数、つまり 20 GHz 付近では、水の吸収が強すぎて、波は表面から約 1 ミリメートル以内で使い切られ、食品の内側はゆっくりした熱伝導でしか温まりません。2.45 GHz では吸収が弱いので、波は最初の数センチメートルにわたってエネルギーを与えます。',
 [p('lf',r'Frequency: \(\log_{10}\) GHz',r'周波数：\(\log_{10}\) GHz',-1,2.3,0.02,0.39),p('T','Water temperature (°C)','水の温度（°C）',0,95,5,25)]),
L('magnetron-orbits','3. The magnetron','3. マグネトロン',
 r"""A magnetron is a diode with a magnet. Electrons boil off a hot central cathode and are pulled outwards by several thousand volts towards a surrounding copper anode.

Try: Raise the magnetic field until the electron no longer reaches the anode, and see how the anode voltage moves that point.

A magnetic field along the axis pushes sideways on every moving electron, at right angles to its motion, and bends its path. With a weak field the electron still reaches the anode. Above a critical field, the Hull cut-off, it is turned right round before it gets there and falls back towards the cathode, and the electrons form a cloud that circles in the gap.

The anode is not smooth: it carries a ring of cavities, each a tiny resonator tuned to 2.45 GHz. As the cloud sweeps past their mouths it is slowed by the field of the waves in them and gives up its energy to those waves, which an antenna then leads out to the oven.""",
 r"""マグネトロンは、磁石の付いた二極管です。電子は中央の熱い陰極から飛び出し、数千ボルトの電圧で、周りを囲む銅の陽極へ向かって外向きに引かれます。

試す：電子が陽極に届かなくなるまで磁場を強くしてください。陽極電圧を変えると、その境目が動きます。

軸に沿った磁場は、動いている電子を、その運動と直角の横向きに押し、進路を曲げます。磁場が弱ければ、電子は陽極に届きます。ハルの遮断磁場と呼ばれる臨界値を超えると、電子は陽極に届く前に完全に向きを変えられて陰極のほうへ戻り、電子はすき間を回る雲を作ります。

陽極は滑らかではなく、空洞の輪をもっています。それぞれの空洞は、2.45 GHz に合わせた小さな共振器です。雲が空洞の口のそばを通り過ぎるとき、中の波の電場で減速され、そのエネルギーを波に渡します。その波をアンテナがレンジへ導きます。""",
 [('Hull cut-off field','ハルの遮断磁場',r"B_c=\frac{\sqrt{8mV/e}}{r_b\,(1-r_a^{2}/r_b^{2})}"),
  ('Motion of the electron','電子の運動',r"m\,\dot{\mathbf v}=-e\,(\mathbf E+\mathbf v\times\mathbf B)"),
  ('Electric field','電場',r"E_r=\frac{V}{r\ln(r_b/r_a)}")],
 r'With a cathode of radius 2 mm, an anode of 4.5 mm and 4 kV between them, \(\sqrt{8mV/e}=4.27\times10^{-4}\) T m and \(r_b(1-r_a^2/r_b^2)=3.61\) mm, so the cut-off field is 118 mT. At 110 mT the electron reaches the anode; at 125 mT it turns back 4.25 mm from the axis, and at 160 mT, 3.3 mm. An electron crossing the full 4 kV would reach 12 per cent of the speed of light.',
 r'陰極の半径が 2 mm、陽極が 4.5 mm、その間の電圧が 4 kV のとき、\(\sqrt{8mV/e}=4.27\times10^{-4}\) T m、\(r_b(1-r_a^2/r_b^2)=3.61\) mm なので、遮断磁場は 118 mT です。110 mT では電子は陽極に届きます。125 mT では軸から 4.25 mm のところで、160 mT では 3.3 mm のところで向きを変えます。4 kV の全電圧を横切った電子は、光速の 12 % に達します。',
 r'One electron is followed through the steady fields of a smooth diode. The working tube depends on the electrons acting together: the cloud bunches into spokes that turn in step with the waves, and that interaction, which decides the power and efficiency, is not modeled. Dimensions are representative of a domestic tube.',
 r'ここでは、滑らかな二極管の定常な場の中の電子 1 個を追っています。実際の管の動作は、電子の集団としてのふるまいによります。雲はスポーク状にまとまり、波と歩調を合わせて回ります。出力と効率を決めるこの相互作用は、モデル化していません。寸法は、家庭用の管の代表的な値です。',
 'Why does a magnetron need a magnet?','マグネトロンに磁石が必要なのはなぜですか？',
 r'Without it electrons would fly straight from cathode to anode and deliver their energy as heat. The magnetic field bends them into paths that circle the cathode, so they pass the mouths of the resonant cavities again and again and can give their energy to the microwaves in the cavities instead.',
 r'磁石がなければ、電子は陰極から陽極へまっすぐ飛び、エネルギーを熱として渡してしまいます。磁場は電子を陰極の周りを回る進路に曲げるので、電子は共振空洞の口のそばを何度も通り、エネルギーを空洞の中のマイクロ波に渡すことができます。',
 [p('kv','Anode voltage (kV)','陽極電圧（kV）',0.5,6,0.1,4),p('b','Magnetic field (mT)','磁場（mT）',20,300,2,160)])])
