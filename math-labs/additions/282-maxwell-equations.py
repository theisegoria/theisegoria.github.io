# Addition by hand: Maxwell's equations as one system (exec'd by build.py). All three labs are 3D.
add_expansion('maxwell-equations',"Maxwell's equations: four laws, one system, and the wave that follows",'マクスウェル方程式：4 つの法則が 1 つになり、波が生まれる',r"""Rub a balloon and it pulls at your hair. Hold a compass near a wire and the needle turns when the current is switched on. Move a magnet through a coil and a lamp lights up. For a long time these were separate facts about separate things. By 1865 James Clerk Maxwell had gathered them into one set of equations, and when he did, light fell out.

There are two fields. The electric field \(\mathbf E\) pushes on every charge. The magnetic field \(\mathbf B\) pushes only on charges that move. Each is an arrow at every point of space. The four equations say how these arrows must be arranged, and they do it with two simple questions.

The first question is asked with a closed box. Does more of the field flow out than in? The second is asked with a closed loop. If you walk once round it, does the field push you along on the whole, or does it cancel? Two questions for two fields make four laws.

Three of the laws were known from experiment. The fourth, as it stood, contradicted the conservation of charge as soon as a current stopped at a capacitor. Maxwell added one term: a changing electric field makes a magnetic field, just as a current does. Since a changing magnetic field already made an electric one, the two could now keep each other going through empty space. He worked out the speed and found that of light.

The experiments move a box and a loop through four fields, hang a surface between the plates of a capacitor, and shake a sheet of current to send off a pulse.""",r"""風船をこすると髪の毛が引き寄せられます。導線のそばに方位磁針を置いて電流を流すと、針が振れます。コイルの中で磁石を動かすと、電球が光ります。長いあいだ、これらは別々のものについての別々の事実でした。1865 年までにジェームズ・クラーク・マクスウェルがこれらを 1 組の方程式にまとめると、そこから光が出てきました。

場は 2 つあります。電場 \(\mathbf E\) はどの電荷も押します。磁場 \(\mathbf B\) は動いている電荷だけを押します。どちらも、空間のすべての点に 1 本ずつある矢印です。4 つの方程式は、この矢印がどう並ばなければならないかを、2 つの簡単な問いで述べています。

1 つ目の問いは、閉じた箱で尋ねます。出ていく流れは、入ってくる流れより多いでしょうか。2 つ目は、閉じた輪で尋ねます。輪を 1 周歩くと、場は全体として前へ押してくれるでしょうか、それとも打ち消し合うでしょうか。2 つの場に 2 つの問いで、4 つの法則になります。

3 つの法則は実験から知られていました。4 つ目は、元の形のままでは、電流がコンデンサーで途切れたとたんに電荷の保存と矛盾します。マクスウェルは項を 1 つ加えました。変化する電場は、電流と同じように磁場を作る、というものです。変化する磁場が電場を作ることはすでに知られていたので、2 つの場は何もない空間を、互いに支え合いながら進めることになります。その速さを計算すると、光の速さでした。

ここでの実験では、箱と輪を 4 つの場の中で動かし、コンデンサーの極板の間に面を垂らし、電流の板を揺らしてパルスを送り出します。""",'physics',"Electric and magnetic fields, Ampère's law, partial derivatives",'電場と磁場、アンペールの法則、偏微分','The Feynman Lectures on Physics, Vol. II, chapter 18: The Maxwell Equations','https://www.feynmanlectures.caltech.edu/II_18.html',[
L('mx-laws','1. A box and a loop: the four laws','1. 箱と輪：4 つの法則',
 r"""Put a small box into a field and add up the flow through its six faces, counting outward as positive. Or lay down a small loop, walk round it counterclockwise, and add up the push along its edges. The sums are called the flux and the circulation.

Try: Drag the box out of the charged ball. The sum falls to zero, although strong field still crosses the faces. Then choose the magnet and look for a place where the sum is not zero.

The first law, Gauss's law, says that the flux of \(\mathbf E\) out of any box is the charge inside, divided by \(\varepsilon_0\). Charges outside do send field through the box, but every line that enters also leaves. The second law says the same of \(\mathbf B\), with nothing on the right. There is no magnetic charge. Half a magnet in the box does not help: the field that leaves near the north pole has come up through the magnet itself.

The other two laws are about the loop. Faraday's law says that the circulation of \(\mathbf E\) is the rate at which the magnetic flux through the loop falls. Ampère's law says that the circulation of \(\mathbf B\) is \(\mu_0\) times the current through the loop.

Now shrink the box while it stays inside the source. The sum shrinks too, but the sum divided by the volume settles on a fixed number that belongs to the point. It is called the divergence. For a loop, the sum divided by the area gives the curl. In this form the laws hold at every single point.""",
 r"""場の中に小さな箱を置き、6 つの面を通る流れを、外向きを正として足し合わせます。あるいは小さな輪を置き、反時計回りに 1 周しながら、辺に沿った押しを足し合わせます。この合計を、それぞれ流束、循環といいます。

試す：箱を、電荷を帯びた球の外へドラッグしてください。面を横切る場はまだ強いのに、合計は \(0\) になります。次に磁石を選び、合計が \(0\) でない場所を探してください。

1 つ目の法則、ガウスの法則は、どんな箱でも、外へ出る \(\mathbf E\) の流束は中の電荷を \(\varepsilon_0\) で割ったものだといいます。外の電荷も箱の中に場を送りますが、入った力線は必ず出ていきます。2 つ目の法則は \(\mathbf B\) について同じことをいい、右辺は \(0\) です。磁荷というものはありません。磁石の半分を箱に入れても同じです。N 極の近くから出る磁場は、磁石の中を通って上がってきたものだからです。

残りの 2 つは輪についての法則です。ファラデーの法則は、\(\mathbf E\) の循環は、輪を貫く磁束が減る速さに等しいといいます。アンペールの法則は、\(\mathbf B\) の循環は、輪を貫く電流の \(\mu_0\) 倍だといいます。

では、箱を源の中に置いたまま小さくしていきます。合計も小さくなりますが、合計を体積で割ったものは、その点に固有の決まった値に落ち着きます。これを発散といいます。輪の場合、合計を面積で割ったものが回転です。この形にすると、法則は 1 つ 1 つの点で成り立ちます。""",
 [('Gauss','ガウス',r"\oint\mathbf E\cdot d\mathbf A=\frac{Q}{\varepsilon_0}"),
  ('No magnetic charge','磁荷はない',r"\oint\mathbf B\cdot d\mathbf A=0"),
  ('Faraday','ファラデー',r"\oint\mathbf E\cdot d\boldsymbol\ell=-\frac{d\Phi_B}{dt}"),
  ('Ampère, steady currents','アンペール（定常電流）',r"\oint\mathbf B\cdot d\boldsymbol\ell=\mu_0I"),
  ('At a single point','1 つの点で',r"\begin{aligned}\nabla\cdot\mathbf E&=\rho/\varepsilon_0\\\nabla\cdot\mathbf B&=0\\\nabla\times\mathbf E&=-\partial\mathbf B/\partial t\\\nabla\times\mathbf B&=\mu_0\mathbf J\end{aligned}")],
 r"The ball holds \(10\) nC in \(\tfrac43\pi(2\ \mathrm{cm})^3=33.51\ \mathrm{cm^3}\). A box of side \(1\) cm inside it therefore holds \(10/33.51=0.298\) nC, and the flux out of it is \(0.298\times10^{-9}/(8.854\times10^{-12})=33.7\) V m. In the coil the field rises by \(50\) T/s. A loop of side \(2\) cm round the axis collects \(50\times4\times10^{-4}=0.020\) Wb/s, so the circulation of \(\mathbf E\) is \(-20\) mV. The minus sign means that the push runs clockwise.",
 r"球には体積 \(\tfrac43\pi(2\ \mathrm{cm})^3=33.51\ \mathrm{cm^3}\) に \(10\) nC の電荷が入っています。中に置いた 1 辺 \(1\) cm の箱には \(10/33.51=0.298\) nC が入り、外へ出る流束は \(0.298\times10^{-9}/(8.854\times10^{-12})=33.7\) V m です。コイルの磁場は毎秒 \(50\) T ずつ強くなります。軸を囲む 1 辺 \(2\) cm の輪には毎秒 \(50\times4\times10^{-4}=0.020\) Wb が加わるので、\(\mathbf E\) の循環は \(-20\) mV です。負の符号は、押しが時計回りであることを表します。",
 r"A sum of zero does not mean that the field is zero. It means that the faces, or the edges, cancel. The laws fix only these sums: to get the field itself you need all four together, or enough symmetry. And the electric field round the coil is there even where \(\mathbf B\) is zero, outside the windings. A loop out there that does not go round the coil has no circulation, but one that goes round it does.",
 r"合計が \(0\) でも、場が \(0\) とは限りません。面どうし、辺どうしが打ち消し合っているだけです。法則が決めるのはこの合計だけなので、場そのものを求めるには、4 つの法則を合わせて使うか、十分な対称性が必要です。また、コイルのまわりの電場は、\(\mathbf B\) が \(0\) の巻き線の外側にもあります。外側にあってコイルを囲まない輪の循環は \(0\) ですが、コイルを囲む輪の循環は \(0\) ではありません。",
 'Why is the flux of \\(\\mathbf B\\) zero even when the box holds only the north half of a magnet?','箱に磁石の N 極側の半分だけを入れても、\\(\\mathbf B\\) の流束が \\(0\\) なのはなぜですか？',
 r"The field lines of \(\mathbf B\) are closed. What leaves the box above the pole enters it from below, through the cut across the magnet, where the field is strongest.",
 r"\(\mathbf B\) の力線は閉じているからです。極の上から箱を出ていくものは、磁石を横切る切り口を通って下から入ってきます。そこは磁場が最も強いところです。",
 [['law','Law','法則',0,3,1,0,[['Gauss','ガウス'],['no magnetic charge','磁荷なし'],['Faraday','ファラデー'],['Ampère','アンペール']]],p('x','Distance from the axis (cm)','軸からの距離（cm）',0,4.5,.1,2),p('s','Side of the box or loop (cm)','箱や輪の 1 辺（cm）',.5,3,.1,2)]),
L('mx-displacement','2. The gap in the wire, and the missing term','2. 導線の切れ目と、足りなかった項',
 r"""Ampère's law speaks of the current through a loop. But a loop is only a rim, and many surfaces have the same rim: a flat disc, or a deep bag like a butterfly net. If the law is to mean anything, every one of them must give the same answer.

Try: Lower the bag from the flat disc until its base hangs between the plates, and watch the bars. Then make the loop smaller than the plates.

A capacitor breaks the old law. While it charges, current runs down the wire and stops at the upper plate. The flat disc is pierced by the wire, so the current through it is \(I\). The bag passes between the plates, where no charge crosses at all, so the current through it is zero. The compass needles on the loop cannot obey both.

Between the plates something does change. Charge gathers on them, and the electric field in the gap grows. Work out \(\varepsilon_0\) times the rate at which its flux grows and you get exactly \(I\). So Maxwell added this quantity to the current. It is called the displacement current, although nothing is displaced in empty space. With it every bag gives the same sum, whether the wire, the plate or the gap supplies it.

This is not a trick to save one example. Charge is conserved: whatever current runs into a region without leaving it must pile up there, and by Gauss's law the flux out of the region grows at the matching rate. The new term is just what the other laws and the conservation of charge ask for.""",
 r"""アンペールの法則は、輪を貫く電流について述べています。しかし輪は縁にすぎず、同じ縁をもつ面はたくさんあります。平らな円板でも、虫取り網のような深い袋でもかまいません。法則に意味があるなら、どの面でも同じ答えにならなければなりません。

試す：平らな円板から袋を下げていき、底が極板の間に来るまで、棒グラフを見ていてください。次に、輪を極板より小さくしてみてください。

元の法則はコンデンサーで破綻します。充電中、電流は導線を下り、上の極板で止まります。平らな円板は導線に貫かれるので、通る電流は \(I\) です。袋は極板の間を通りますが、そこを横切る電荷はないので、通る電流は \(0\) です。輪の上に置いた方位磁針が、この両方に従うことはできません。

しかし、極板の間でも変化は起きています。極板に電荷がたまり、すき間の電場が強くなっていくのです。その流束が増える速さに \(\varepsilon_0\) を掛けると、ちょうど \(I\) になります。そこでマクスウェルは、この量を電流に加えました。何もない空間で何かがずれるわけではありませんが、変位電流と呼ばれています。これを加えると、導線、極板、すき間のどこから来るにしても、どの袋でも合計は同じになります。

これは 1 つの例を救うための小細工ではありません。電荷は保存されます。ある領域に流れ込んだまま出ていかない電流は、そこに電荷としてたまるしかなく、ガウスの法則により、領域から出る流束がそれに見合う速さで増えます。新しい項は、ほかの法則と電荷の保存が求めているものにほかなりません。""",
 [('Ampère and Maxwell','アンペールとマクスウェル',r"\oint\mathbf B\cdot d\boldsymbol\ell=\mu_0\!\left(I+\varepsilon_0\frac{d\Phi_E}{dt}\right)"),
  ('Field in the gap','すき間の電場',r"\begin{aligned}E&=\frac{Q}{\varepsilon_0\pi R^2}\\\frac{dQ}{dt}&=I\end{aligned}"),
  ('At a single point','1 つの点で',r"\nabla\times\mathbf B=\mu_0\mathbf J+\mu_0\varepsilon_0\frac{\partial\mathbf E}{\partial t}"),
  ('Between the plates','極板の間',r"B=\frac{\mu_0I\rho}{2\pi R^2}\;\;(\rho\le R)")],
 r"Charge the plates with \(I=1\) mA. Their area is \(\pi(0.1)^2=0.03142\ \mathrm{m^2}\), so the field in the gap grows by \(10^{-3}/(8.854\times10^{-12}\cdot0.03142)=3.59\times10^9\) V/m every second. After \(1\) microsecond it is \(3.59\) kV/m, and the plates, \(1\) cm apart, differ by \(35.9\) V. On a loop of radius \(12\) cm the magnetic field is \(2\times10^{-7}\cdot10^{-3}/0.12=1.67\) nT, whichever surface you use. That is about thirty thousand times weaker than the field of the Earth.",
 r"\(I=1\) mA で充電します。極板の面積は \(\pi(0.1)^2=0.03142\ \mathrm{m^2}\) なので、すき間の電場は毎秒 \(10^{-3}/(8.854\times10^{-12}\cdot0.03142)=3.59\times10^9\) V/m ずつ強くなります。\(1\) マイクロ秒後には \(3.59\) kV/m となり、\(1\) cm 離れた極板の電位差は \(35.9\) V です。半径 \(12\) cm の輪の上の磁場は、どの面を使っても \(2\times10^{-7}\cdot10^{-3}/0.12=1.67\) nT です。地球の磁場のおよそ 3 万分の 1 です。",
 r"The displacement current is a changing field and not a flow of charge, so nothing is heated by it in empty space. The numbers here take the plates to be close together, so that the field stays in the gap; near the edge of real plates it bulges out a little. For a smaller loop, part of the current that the bag catches is charge moving outward inside the upper plate.",
 r"変位電流は変化する場であって、電荷の流れではありません。何もない空間を熱することもありません。ここでの数値は、極板どうしが近く、電場がすき間の中に収まっているとしたものです。実際の極板では、縁の近くで電場が少し外へふくらみます。輪が極板より小さいとき、袋を通る電流の一部は、上の極板の中を外へ向かう電荷です。",
 'A capacitor has been charging for a long time and the current has stopped. What is the displacement current in the gap?','コンデンサーの充電がすっかり終わり、電流が止まりました。すき間の変位電流はいくらですか？',
 r"Zero. The electric field in the gap is strong but no longer changing, and only its rate of change counts.",
 r"\(0\) です。すき間の電場は強いままですが、もう変化していません。数えられるのは変化の速さだけだからです。",
 [p('b','How deep the bag hangs','袋の深さ',0,1,.01,.55),p('rho',r'Radius of the loop \(\rho\) (cm)',r'輪の半径 \(\rho\)（cm）',2,14,.5,12),p('I',r'Current \(I\) (mA)',r'電流 \(I\)（mA）',.2,2,.1,1),p('t','Time since the switch (µs)','スイッチを入れてからの時間（µs）',0,1,.01,.6)]),
L('mx-wave','3. Two curls make a wave','3. 2 つの回転から波が生まれる',
 r"""Take empty space, with no charge and no current. The two box laws now say only that field lines never end. The two loop laws say something livelier: where \(\mathbf B\) changes, \(\mathbf E\) curls, and where \(\mathbf E\) changes, \(\mathbf B\) curls. Each field feeds the other.

Try: Press Play to send a pulse of current through the sheet. Then drag \(u\) on the right-hand graph until the two lines meet.

While the current flows, a magnetic field appears on both sides of the sheet. Its growth makes an electric field a little further out, whose growth makes a magnetic field further out still. The current stops after a few nanoseconds, but the pulse does not. It has left the sheet and travels alone.

Why at that speed? Suppose the pulse moves at some speed \(u\). A narrow loop lying in its path sees the magnetic flux change as the pulse sweeps over it, and Faraday's law then demands \(E=uB\). A loop turned the other way sees the electric flux change, and the last law demands \(B=\mu_0\varepsilon_0uE\). Both hold only if \(\mu_0\varepsilon_0u^2=1\).

The numbers \(\varepsilon_0\) and \(\mu_0\) come from experiments with charged plates and coils on a table. Nothing in them mentions light. Together they give \(299\,792\) kilometers per second. In a clear plastic the electric law contains \(\varepsilon_r\varepsilon_0\) in place of \(\varepsilon_0\), and the pulse goes slower.""",
 r"""電荷も電流もない空間を考えます。すると箱の 2 つの法則は、力線がどこでも途切れないというだけになります。輪の 2 つの法則はもっと活発です。\(\mathbf B\) が変化するところでは \(\mathbf E\) が渦を巻き、\(\mathbf E\) が変化するところでは \(\mathbf B\) が渦を巻きます。2 つの場は互いに支え合います。

試す：再生を押して、板に短い電流を流してください。次に右のグラフで、2 本の線が出会うところまで \(u\) をドラッグしてください。

電流が流れているあいだ、板の両側に磁場が現れます。磁場が強くなると少し先に電場ができ、電場が強くなるとさらに先に磁場ができます。電流は数ナノ秒で止まりますが、パルスは止まりません。板を離れ、ひとりで進んでいきます。

なぜこの速さなのでしょうか。パルスが速さ \(u\) で進むとします。通り道に置いた細い輪は、パルスが通り過ぎるときに磁束の変化を受けるので、ファラデーの法則は \(E=uB\) を求めます。向きを変えた輪は電場の流束の変化を受けるので、最後の法則は \(B=\mu_0\varepsilon_0uE\) を求めます。両方が成り立つのは \(\mu_0\varepsilon_0u^2=1\) のときだけです。

\(\varepsilon_0\) と \(\mu_0\) の値は、机の上の帯電した板やコイルの実験で決まります。光のことはどこにも出てきません。それなのに、2 つを合わせると毎秒 \(299\,792\) キロメートルになります。透明なプラスチックの中では、電場の法則の \(\varepsilon_0\) が \(\varepsilon_r\varepsilon_0\) に変わり、パルスは遅くなります。""",
 [('Faraday along one line','1 本の直線に沿ったファラデーの法則',r"\frac{\partial B_y}{\partial t}=\frac{\partial E_z}{\partial x}"),
  ('Ampère and Maxwell','アンペールとマクスウェル',r"\varepsilon_0\varepsilon_r\frac{\partial E_z}{\partial t}=\frac1{\mu_0}\frac{\partial B_y}{\partial x}"),
  ('Put together','合わせると',r"\frac{\partial^2E_z}{\partial t^2}=\frac1{\varepsilon_r\varepsilon_0\mu_0}\,\frac{\partial^2E_z}{\partial x^2}"),
  ('Speed','速さ',r"v=\frac1{\sqrt{\varepsilon_r\varepsilon_0\mu_0}}=\frac{c}{\sqrt{\varepsilon_r}}"),
  ('The two fields','2 つの場の比',r"E=vB")],
 r"\(\varepsilon_0\mu_0=8.854\times10^{-12}\cdot1.2566\times10^{-6}=1.1126\times10^{-17}\ \mathrm{s^2/m^2}\), and one over its square root is \(2.998\times10^8\) m/s. The current in the sheet reaches \(1\) A for every meter of its width. Half of the jump in \(\mathbf B\) falls on each side, so \(B=\mu_0/2=0.628\ \mathrm{\mu T}\), and \(E=cB=188\) V/m. In polyethylene, with \(\varepsilon_r=2.25\), the pulse moves at \(2.998/1.5=2.00\times10^8\) m/s and \(E\) is \(126\) V/m.",
 r"\(\varepsilon_0\mu_0=8.854\times10^{-12}\cdot1.2566\times10^{-6}=1.1126\times10^{-17}\ \mathrm{s^2/m^2}\) で、その平方根の逆数は \(2.998\times10^8\) m/s です。板の電流は、幅 \(1\) m あたり最大 \(1\) A になります。\(\mathbf B\) のとびは両側に半分ずつ分かれるので \(B=\mu_0/2=0.628\ \mathrm{\mu T}\)、そして \(E=cB=188\) V/m です。\(\varepsilon_r=2.25\) のポリエチレンの中では、パルスは \(2.998/1.5=2.00\times10^8\) m/s で進み、\(E\) は \(126\) V/m です。",
 r"In the wave the two fields rise and fall together. One does not wait for the other to vanish, as is often said. They are at right angles to each other and to the direction of travel, and \(\mathbf E\times\mathbf B\) points the way the pulse goes, so on the two sides of the sheet \(\mathbf B\) has opposite signs while \(\mathbf E\) has the same. The arrows are not things sticking out into space: each shows the strength at the point where it starts. And this pulse keeps its height only because the sheet is endless. Waves from a small source weaken as they spread.",
 r"波の中で 2 つの場は同時に強くなり、同時に弱くなります。よくいわれるように、一方が消えるのを他方が待つわけではありません。2 つの場は互いに垂直で、進む向きにも垂直です。\(\mathbf E\times\mathbf B\) がパルスの進む向きを指すので、板の両側で \(\mathbf E\) の符号は同じ、\(\mathbf B\) の符号は逆になります。矢印は空間に突き出た物ではなく、根元の点での強さを表しています。また、このパルスの高さが変わらないのは、板が限りなく広いからです。小さな源から出る波は、広がるにつれて弱くなります。",
 'What would be missing from the picture without the term that Maxwell added?','マクスウェルが加えた項がなければ、この図から何がなくなりますか？',
 r"The wave. In empty space a changing \(\mathbf E\) would then make no \(\mathbf B\), so nothing could carry the pulse beyond the sheet once the current stopped.",
 r"波がなくなります。何もない空間で \(\mathbf E\) が変化しても \(\mathbf B\) はできず、電流が止まったあとにパルスを先へ運ぶものがなくなるからです。",
 [p('t','Time (ns)','時刻（ns）',0,16,.1,8.5),p('w','Length of the current pulse (ns)','電流パルスの長さ（ns）',.4,1.2,.1,.8),p('er',r'Relative permittivity \(\varepsilon_r\) of the medium',r'媒質の比誘電率 \(\varepsilon_r\)',1,9,.25,1),p('u',r'Trial speed \(u\) (\(10^8\) m/s)',r'試す速さ \(u\)（\(10^8\) m/s）',.5,5,.01,2)])])
