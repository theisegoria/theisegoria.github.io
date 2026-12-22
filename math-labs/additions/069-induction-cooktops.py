# Addition by hand: the induction cooktop (exec'd by build.py). Lab 1 is 3D.
add_expansion('induction-cooktops','Induction cooktops: heating the pan, not the hob','IH クッキングヒーター：鍋そのものを熱する',r"""An induction hob has no hot element. Under its glass is a coil of wire carrying a current that reverses tens of thousands of times a second, and the changing magnetic field of that coil drives currents in the metal of whatever pan sits above it. Those currents meet resistance and the pan heats itself.

Whether this works depends almost entirely on the pan: in iron the current is crowded into a very thin layer and meets a large resistance, while aluminum and copper conduct so well that the same field makes hardly any heat.

The electronics have their own trick, tuning coil and capacitor to ring together and setting the power by how close to that note they drive. These experiments open the hob, compare pan metals, and drive the circuit.""",r"""IH クッキングヒーターには、熱くなる発熱体がありません。ガラスの下には、毎秒数万回向きを変える電流が流れるコイルがあり、そのコイルの変化する磁場が、上に置かれた鍋の金属の中に電流を流します。その電流が抵抗を受け、鍋は自分で発熱します。

これがうまくいくかどうかは、ほぼ鍋で決まります。鉄では電流がごく薄い層に押し込められて大きな抵抗を受けますが、アルミニウムや銅は電気をよく通すので、同じ磁場でもほとんど熱が生じません。

電子回路にも工夫があります。コイルとコンデンサーを共振させ、その共振にどれだけ近い周波数で駆動するかで電力を決めます。ここでの実験では、調理器を開け、鍋の金属を比べ、回路を駆動します。""",'engineering','Faraday’s law, resistance and power, resonance in a circuit','ファラデーの法則、抵抗と電力、回路の共振','O. Lucía, P. Maussion, E. J. Dede and J. M. Burdío · Induction heating technology and its applications (IEEE Transactions on Industrial Electronics, 2014)','https://doi.org/10.1109/TIE.2013.2281162',[
L('induction-hob','1. The hob and the pan','1. 調理器と鍋',
 r"""The coil is a flat spiral, and its field loops up through the glass, through the base of the pan and back down outside. Because the field is changing, Faraday’s law says a voltage appears round any loop it threads, and in a sheet of metal that voltage drives a current round in circles, a mirror image of the current in the coil above which it flows.

Try: Change the pan and the power level, and watch the ring of heat above the winding.

Coil and pan are the two windings of a transformer, the pan being a single turn shorted on itself. The pan’s resistance is what turns the current into heat, and seen from the coil it looks like a resistor of a few ohms.

The heat is made only where the current flows, in a ring under the winding; none is made at the center. A base that conducts heat well spreads the ring out before it reaches the food.""",
 r"""コイルは平たい渦巻きで、その磁場はガラスを通って上へ抜け、鍋の底を通り、外側を回って下へ戻ります。磁場が変化しているので、ファラデーの法則により、磁場が貫くどんな輪にも電圧が生じます。金属の板の中では、その電圧が円を描く電流を流します。これは、真下にあるコイルの電流の鏡像です。

試す：鍋と火力を変えて、巻線の真上にできる熱の輪を見てください。

コイルと鍋は変圧器の二つの巻線で、鍋は自分自身で短絡した 1 巻きに当たります。鍋の抵抗が電流を熱に変え、コイルから見ると鍋は数オームの抵抗に見えます。

熱が生じるのは電流が流れる場所、つまり巻線の真上の輪だけで、中心では生じません。熱をよく伝える底は、熱が食品に届く前に輪を広げます。""",
 [('Faraday’s law','ファラデーの法則',r"\oint\mathbf E\cdot d\boldsymbol\ell=-\frac{d\Phi}{dt}"),
  ('Heat per unit area','単位面積あたりの発熱',r"q(r)=\tfrac12R_sK(r)^{2}"),
  ('Efficiency','効率',r"\eta=\frac{R_{\rm pan}}{R_{\rm pan}+R_{\rm coil}}")],
 r'With a winding from 3 to 9 cm radius, the heated ring has an area of \(\pi(0.09^2-0.03^2)=226\) cm². A cast-iron pan looks like 4 Ω to the coil, whose own resistance is 0.08 Ω, so 98 per cent of the power reaches the pan. Its thick base spreads the heat over about 2 cm, and the center of the pan gets about 15 per cent of the peak. An aluminum pan looks like 0.16 Ω: only 67 per cent would reach it, and the hob refuses it.',
 r'巻線が半径 3 cm から 9 cm にあるとき、加熱される輪の面積は \(\pi(0.09^2-0.03^2)=226\) cm² です。鋳鉄の鍋は、コイルから見ると 4 Ω に見えます。コイル自身の抵抗は 0.08 Ω なので、電力の 98 % が鍋に届きます。厚い底は熱を約 2 cm にわたって広げ、鍋の中心には最大値の約 15 % が届きます。アルミニウムの鍋は 0.16 Ω に見え、届くのは 67 % だけなので、調理器はこの鍋を受け付けません。',
 r'The hob is a generic single-zone design. The field lines are a sketch, the equivalent resistances are representative round values, and the spreading of heat in the base is a simple smoothing whose width grows with the base’s thickness and conductivity. The food and the water in it take heat away unevenly, which is not modeled.',
 r'調理器は、加熱部が一つの一般的な設計です。磁力線は模式図で、等価抵抗は切りのよい代表値です。底の中での熱の広がりは、底の厚さと熱伝導率に応じて幅が広がる単純な平滑化で表しています。食品とその中の水は熱を不均一に奪いますが、それはモデル化していません。',
 'Why does the glass of an induction hob stay much cooler than the pan?','IH クッキングヒーターのガラスが、鍋よりずっと冷たいままなのはなぜですか？',
 r'The heat is produced by currents flowing in the metal of the pan. Glass does not conduct electricity, so the changing magnetic field passes through it without driving any current and makes no heat in it. The glass warms only by contact with the hot pan above.',
 r'熱は、鍋の金属の中を流れる電流によって生じます。ガラスは電気を通さないので、変化する磁場はガラスに電流を流すことなく通り抜け、ガラスの中では熱が生じません。ガラスは、上の熱い鍋との接触で温まるだけです。',
 [c('pan','Pan','鍋',0,4,1,0,[['cast iron','鋳鉄'],['magnetic stainless steel','磁性ステンレス'],['non-magnetic stainless steel','非磁性ステンレス'],['aluminum','アルミニウム'],['copper','銅']]),p('lev','Power level','火力',1,9,1,6)]),
L('pan-materials','2. Why only some pans work','2. 使える鍋が限られる理由',
 r"""An alternating field does not fill a conductor. The current it induces at the surface makes a field of its own that opposes the change deeper in, so both field and current die away with depth, falling by a factor \(e\) in one skin depth.

Try: Compare iron with aluminum and copper, and raise the frequency to see the skin depth shrink.

The skin depth is smaller at higher frequency, in a better conductor and, above all, in a magnetic material, where the metal’s own magnetization multiplies the opposing field a hundred-fold or more. A thin layer is a narrow path, and a narrow path has a high resistance.

For a given current in the coil the same current is induced in any pan, so the heat is proportional to this surface resistance. Iron and magnetic steel give a milliohm or more per square. Aluminum and copper give a twentieth of that, so the hob would need several times the current for the same heat.""",
 r"""交流の磁場は、導体の中を満たしません。表面に誘導された電流が、奥での変化に逆らう磁場を自分で作るので、磁場も電流も深さとともに弱まり、表皮深さ一つ分で \(e\) 分の 1 になります。

試す：鉄をアルミニウムや銅と比べてください。周波数を上げると、表皮深さが小さくなります。

表皮深さは、周波数が高いほど、導体が良いほど小さくなり、とりわけ磁性のある材料では、金属自身の磁化が逆向きの磁場を 100 倍以上に強めるので、ずっと小さくなります。薄い層は狭い通り道で、狭い通り道は抵抗が大きくなります。

コイルの電流が同じなら、どの鍋にも同じ電流が誘導されるので、発熱はこの表面抵抗に比例します。鉄や磁性のある鋼では、正方形一つあたり 1 ミリオーム以上になります。アルミニウムや銅ではその 20 分の 1 なので、同じ熱を得るには、調理器は数倍の電流を流さなければなりません。""",
 [('Skin depth','表皮深さ',r"\delta=\sqrt{\frac{\rho}{\pi f\mu_0\mu_r}}"),
  ('Surface resistance','表面抵抗',r"R_s=\frac{\rho}{\min(\delta,\,t)}"),
  ('Heat in the pan','鍋の発熱',r"P=\tfrac12R_sK^{2}A")],
 r'At 24 kHz, cast iron (\(\rho=1.0\times10^{-7}\) Ω m, \(\mu_r=200\)) has a skin depth of 0.073 mm and a surface resistance of 1.38 mΩ. Aluminum (\(2.8\times10^{-8}\) Ω m, not magnetic) has 0.54 mm and 0.052 mΩ, 4 per cent of the iron value. To put 2 kW into the 226 cm² ring takes a sheet current of 11 kA/m in iron and 59 kA/m in aluminum. In non-magnetic stainless steel the skin depth, 2.8 mm, is more than the 0.8 mm base, and the whole thickness carries current: 0.90 mΩ.',
 r'24 kHz では、鋳鉄（\(\rho=1.0\times10^{-7}\) Ω m、\(\mu_r=200\)）の表皮深さは 0.073 mm、表面抵抗は 1.38 mΩ です。アルミニウム（\(2.8\times10^{-8}\) Ω m、非磁性）は 0.54 mm、0.052 mΩ で、鉄の 4 % です。226 cm² の輪に 2 kW を与えるには、鉄では 11 kA/m、アルミニウムでは 59 kA/m のシート電流が必要です。非磁性ステンレスでは、表皮深さ 2.8 mm が底の厚さ 0.8 mm を超えるので、厚さ全体に電流が流れ、0.90 mΩ になります。',
 r'Permeability is taken as a single number. In real iron it depends on the strength of the field and falls as the metal saturates, and iron also heats a little through magnetic hysteresis; both are left out. A base thinner than the skin depth is treated simply as a sheet carrying uniform current.',
 r'透磁率は一つの数値として扱っています。実際の鉄では、透磁率は磁場の強さによって変わり、金属が飽和すると下がります。鉄は磁気ヒステリシスによっても少し発熱しますが、どちらも省いています。表皮深さより薄い底は、一様な電流が流れる板として単純に扱っています。',
 'Why does an aluminum pan not heat on an ordinary induction hob?','普通の IH クッキングヒーターで、アルミニウムの鍋が温まらないのはなぜですか？',
 r'Aluminum conducts electricity very well and is not magnetic, so the induced current spreads through a thick layer and meets very little resistance. The same current that would heat an iron pan strongly makes only a few per cent as much heat, and the hob’s electronics detect this and shut off.',
 r'アルミニウムは電気を非常によく通し、磁性もないので、誘導電流は厚い層に広がり、ほとんど抵抗を受けません。鉄の鍋なら強く加熱できる電流でも、生じる熱は数パーセントにすぎず、調理器の電子回路がこれを検知して停止します。',
 [c('pan','Pan','鍋',0,4,1,0,[['cast iron','鋳鉄'],['magnetic stainless steel','磁性ステンレス'],['non-magnetic stainless steel','非磁性ステンレス'],['aluminum','アルミニウム'],['copper','銅']]),p('f','Frequency (kHz)','周波数（kHz）',10,150,1,24)]),
L('resonant-drive','3. The resonant drive','3. 共振による駆動',
 r"""To push tens of amperes through the coil at tens of kilohertz without wasting power, the hob puts a capacitor in series with it. A coil and a capacitor exchange energy back and forth at a natural frequency, and at that frequency their opposing voltages cancel, leaving only the resistance of the pan to limit the current.

Try: Raise the switching frequency above resonance and watch the power fall, then remove the pan and see what is left to limit the current.

Two transistors connect the pair alternately to the rectified mains and to ground, making a square wave. Driven exactly at resonance the circuit takes the most power; driven higher, the coil’s reactance grows, the current falls, and so does the heat. The control knob therefore sets a frequency.

The same circuit detects the pan. With no pan there is almost no resistance, and a brief test pulse rings on for many cycles instead of dying at once.""",
 r"""数十キロヘルツで数十アンペアを、電力を無駄にせずコイルに流すために、調理器はコイルと直列にコンデンサーを入れます。コイルとコンデンサーは、固有の周波数でエネルギーをやり取りします。その周波数では両者の逆向きの電圧が打ち消し合い、電流を制限するのは鍋の抵抗だけになります。

試す：スイッチング周波数を共振より高くして、電力が下がるのを見てください。次に鍋を外して、電流を制限するものがどれだけ残るかを確かめてください。

二つのトランジスターが、この組を整流した電源と接地に交互につなぎ、方形波を作ります。ちょうど共振の周波数で駆動すると、回路は最大の電力を受け取ります。それより高い周波数では、コイルのリアクタンスが増えて電流が減り、熱も減ります。つまり、火力のつまみは周波数を決めています。

同じ回路が鍋の検知も行います。鍋がなければ抵抗がほとんどなく、短い試験パルスは、すぐには消えずに何周期も鳴り続けます。""",
 [('Resonant frequency','共振周波数',r"f_0=\frac{1}{2\pi\sqrt{LC}}"),
  ('Power into the pan','鍋に入る電力',r"P=\frac{V_1^{2}R}{R^{2}+\bigl(\omega L-\tfrac{1}{\omega C}\bigr)^{2}}"),
  ('Driving voltage','駆動電圧',r"V_1=\frac{\sqrt2}{\pi}V_{dc}"),
  ('Quality factor','品質係数',r"Q=\frac{\omega_0L}{R}")],
 r'With 80 µH and 0.33 µF the circuit rings at 31.0 kHz, and a 325 V supply gives a fundamental of 146 V. A cast-iron pan of 4 Ω driven at 38 kHz takes 1.5 kW with 19 A in the coil and 30 W lost in the coil; at 60 kHz it takes 0.17 kW. An aluminum pan of 0.16 Ω at 38 kHz takes 0.08 kW while the coil carries 23 A. With no pan the quality factor is about 156, and at 33 kHz the coil current would be 74 A.',
 r'80 µH と 0.33 µF では、回路は 31.0 kHz で共振し、325 V の電源から 146 V の基本波が得られます。4 Ω の鋳鉄の鍋を 38 kHz で駆動すると、電力は 1.5 kW、コイルの電流は 19 A、コイルでの損失は 30 W です。60 kHz では 0.17 kW になります。0.16 Ω のアルミニウムの鍋では、38 kHz で 0.08 kW しか入らず、コイルには 23 A が流れます。鍋がないときの品質係数は約 156 で、33 kHz ではコイルの電流は 74 A になります。',
 r'Only the fundamental of the square wave is counted, the pan is a fixed resistance and the coil’s inductance does not change with the pan; in practice a pan lowers the inductance and shifts the resonance, and the controller tracks it. Component values are typical of a 2 kW zone.',
 r'方形波の基本波だけを考え、鍋は一定の抵抗とし、コイルのインダクタンスは鍋によって変わらないものとしています。実際には、鍋はインダクタンスを下げて共振をずらし、制御回路がそれを追いかけます。部品の値は、2 kW の加熱部の典型的なものです。',
 'How does an induction hob know that there is no pan on it?','IH クッキングヒーターは、鍋が載っていないことをどうやって知るのですか？',
 r'The pan is the resistance in the coil’s resonant circuit. Without it the circuit has almost no damping: a short test pulse makes it ring for a long time and draw a large current near resonance. The controller measures this and does not switch the power on.',
 r'鍋は、コイルの共振回路の抵抗に当たります。鍋がなければ回路にはほとんど減衰がなく、短い試験パルスで長く鳴り続け、共振の近くでは大きな電流が流れます。制御回路はこれを測り、電力を入れません。',
 [c('pan','Pan','鍋',0,4,1,0,[['cast iron','鋳鉄'],['magnetic stainless steel','磁性ステンレス'],['non-magnetic stainless steel','非磁性ステンレス'],['aluminum','アルミニウム'],['copper','銅']]),c('on','Pan','鍋の有無',0,1,1,1,[['removed','なし'],['on the hob','あり']]),p('f','Switching frequency (kHz)','スイッチング周波数（kHz）',20,80,0.5,38)])])
