# Addition by hand: magnetostatics (exec'd by build.py). All three labs are 3D, with a flat drawing as the fallback.
add_expansion('magnetostatics','Magnetostatics: Biot-Savart, Ampère’s law and the vector potential','静磁気学：ビオ・サバールの法則、アンペールの法則、ベクトルポテンシャル',r"""Lay a wire over a compass and switch on a current. The needle turns, and it turns to stand across the wire, not along it. Hans Christian Ørsted saw this in 1820, and it was the first sign that electricity and magnetism belong together. A current makes a magnetic field that runs round the wire in circles.

This entry is about steady currents, which do not change with time. Their field stays still, so the subject is called magnetostatics. The question is always the same: here is a wire with a known current, so how strong is the field at this point, and which way does it point?

There are three ways to answer, and each has an experiment. You can cut the wire into short pieces and add up what each contributes. That is the law of Biot and Savart, and it always works. You can walk once round a closed path and add up the field along it. That is Ampère's law, and when the wire is simple enough it gives the answer in one line. Or you can first find another field, the vector potential, whose curl is the magnetic field.

Fields here are given in microteslas. The Earth's field is about \(50\ \mathrm{\mu T}\), a good one to compare with. A household cable carrying \(10\) amperes makes about \(100\ \mathrm{\mu T}\) at a distance of \(2\) cm from a single wire.""",r"""方位磁針の上に導線を渡して電流を流すと、針が回ります。しかも、導線に沿うのではなく、横切る向きに止まります。1820 年にハンス・クリスティアン・エルステッドが見つけたこの現象は、電気と磁気がつながっていることの最初のしるしでした。電流は、導線のまわりを円を描いて回る磁場をつくります。

この項目で扱うのは、時間とともに変わらない定常電流です。磁場も変わらないので、静磁気学と呼ばれます。問いはいつも同じです。電流のわかっている導線があるとき、この点の磁場はどれだけ強く、どちらを向いているでしょうか。

答え方は 3 つあり、それぞれに実験があります。1 つ目は、導線を短い小片に切り、それぞれの寄与を足し合わせる方法です。これがビオ・サバールの法則で、いつでも使えます。2 つ目は、閉じた経路を 1 周しながら、経路に沿った磁場を足していく方法です。これがアンペールの法則で、導線の形が単純なら 1 行で答えが出ます。3 つ目は、回転をとると磁場になる別の場、ベクトルポテンシャルを先に求める方法です。

磁場の単位にはマイクロテスラを使います。地磁気はおよそ \(50\ \mathrm{\mu T}\) で、比べる目安になります。\(10\) アンペアを流す家庭用ケーブルの導線 1 本は、\(2\) cm 離れた所におよそ \(100\ \mathrm{\mu T}\) の磁場をつくります。""",'physics','Vectors and the cross product, integrals as sums of small pieces, and electric current','ベクトルと外積、小さな部分の和としての積分、電流','R. P. Feynman, R. B. Leighton, M. Sands · The Feynman Lectures on Physics, Vol. II, chapters 13 and 14','https://www.feynmanlectures.caltech.edu/II_14.html',[
L('ms-biot-savart','1. A field built from pieces of wire','1. 導線の小片から組み立てる磁場',
 r"""Every short piece of a wire adds a little to the field at a point. The amount is simple: twice the current adds twice as much, and at twice the distance the piece adds a quarter. The direction is the unusual part. It is at right angles both to the piece and to the line from the piece to the point.

Try: Press “Add the pieces” and watch the teal chain grow. Then drag the gold point to the middle of the loop and do it again.

To find that direction, point the fingers of your right hand along the current and bend them towards the point. Your thumb shows which way the piece pushes a compass needle. The cross product in the formula says the same thing. A piece that points straight at the gold point adds nothing at all.

The contributions are arrows, so you add them end to end. That is the teal chain, and the gold arrow from its start to its end is the field. Close to a straight wire all the pieces push the same way and the chain is straight. For a loop the chain bends, because each piece sits somewhere else and pushes in a slightly different direction.

Wind the wire into a coil and the pieces help each other inside. The same \(5\) amperes that give about \(100\ \mathrm{\mu T}\) in the middle of one turn give about ten times as much in the middle of these twelve. Outside the coil the near and the far side of each turn work against each other, and little is left.""",
 r"""導線の短い小片は、どれも 1 つの点の磁場に少しずつ寄与します。大きさは単純です。電流が 2 倍なら寄与も 2 倍、距離が 2 倍なら寄与は 4 分の 1 です。変わっているのは向きです。小片にも、小片から点へ引いた線にも垂直になります。

試す：「小片を足す」を押して、青緑の鎖が伸びていくようすを見てください。次に金色の点を輪の中心へ動かして、もう一度試してください。

向きを知るには、右手の指を電流の向きにそろえ、点の方へ曲げます。そのときの親指の向きが、小片が方位磁針を押す向きです。公式の外積は、これと同じことを表しています。まっすぐ金色の点を向いている小片は、何も加えません。

寄与は矢印なので、つなげて足します。それが青緑の鎖で、始点から終点へ引いた金色の矢印が磁場です。まっすぐな導線のそばでは、どの小片も同じ向きに働くので鎖はまっすぐです。輪では、小片ごとに場所が違い、向きも少しずつ違うので、鎖は曲がります。

導線を巻いてコイルにすると、内側では小片どうしが助け合います。1 巻きの中心でおよそ \(100\ \mathrm{\mu T}\) をつくる \(5\) アンペアが、この 12 回巻きの中心ではおよそ 10 倍の磁場をつくります。コイルの外では、各巻きの近い側と遠い側が逆向きに働き、ほとんど残りません。""",
 [('One short piece','短い小片 1 つ',r"d\mathbf B=\frac{\mu_0I}{4\pi}\,\frac{d\boldsymbol\ell\times\hat{\mathbf r}}{r^2}"),
  ('A straight piece of wire','まっすぐな導線',r"B=\frac{\mu_0I}{4\pi d}\,(\sin\theta_1+\sin\theta_2)"),
  ('On the axis of a loop','輪の軸の上',r"B=\frac{\mu_0IR^2}{2\,(R^2+z^2)^{3/2}}"),
  ('Inside a long coil','長いコイルの中',r"B=\mu_0nI"),
  ('The constant','定数',r"\mu_0\approx4\pi\times10^{-7}\ \mathrm{T\,m/A}")],
 r"One turn with radius \(R=3\) cm carries \(5\) A. At its center every piece is \(3\) cm away and pushes straight along the axis, so the lengths simply add up to \(2\pi R\): \(B=\mu_0I/(2R)=(4\pi\times10^{-7}\cdot5)/0.06=104.7\ \mathrm{\mu T}\), about twice the Earth's field. On the axis \(4\) cm above the center, each piece is \(5\) cm away and only the share \(3/5\) of its push points along the axis. The field falls by the factor \((3/5)^3=0.216\) to \(22.6\ \mathrm{\mu T}\).",
 r"半径 \(R=3\) cm の 1 巻きに \(5\) A を流します。中心では、どの小片も \(3\) cm の距離にあり、まっすぐ軸の向きに働くので、長さがそのまま足されて \(2\pi R\) になります。\(B=\mu_0I/(2R)=(4\pi\times10^{-7}\cdot5)/0.06=104.7\ \mathrm{\mu T}\) で、地磁気のおよそ 2 倍です。中心から軸に沿って \(4\) cm 上では、どの小片も \(5\) cm の距離にあり、軸の向きに残るのは \(3/5\) だけです。磁場は \((3/5)^3=0.216\) 倍の \(22.6\ \mathrm{\mu T}\) になります。",
 r"A single piece cannot carry a steady current on its own: the charge has to come from somewhere and go somewhere. Only the sum over a closed circuit is the real field. The straight wire here leaves out the rest of its circuit, which is taken to be far away. The wires are treated as thin lines, so the gold point is kept \(3\) mm away from their middle.",
 r"小片 1 つだけに定常電流が流れることはありません。電荷はどこかから来て、どこかへ出ていくからです。実際の磁場になるのは、閉じた回路全体にわたる和だけです。ここでのまっすぐな導線では、回路の残りの部分は遠くにあるとして省いています。また、導線を細い線として計算しているので、金色の点は導線の中心から \(3\) mm 以上離しています。",
 'Why does the field at the center of the loop point along the axis, although no piece of the wire does?','輪の中心の磁場は軸の向きです。どの小片も軸の向きではないのに、なぜでしょうか？',
 r"Each push is at right angles to its piece and to the line from the piece to the center. Both of these lie in the plane of the loop, so the only direction left is the axis.",
 r"どの寄与も、小片にも、小片から中心へ引いた線にも垂直です。この 2 つはどちらも輪の面の中にあるので、残る向きは軸だけです。",
 [['shape','Wire','導線',0,2,1,1,[['straight','まっすぐ'],['one loop','1 巻き'],['coil','コイル']]],p('I',r'Current \(I\) (A)',r'電流 \(I\) (A)',1,10,.5,5),p('s','How far along the wire','導線に沿ってどこまで',0,1,.01,.7),p('x',r'Point, \(x\) (cm)',r'点の \(x\) (cm)',-1.5,5,.1,1.5),p('z',r'Point, height \(z\) (cm)',r'点の高さ \(z\) (cm)',-5,5,.1,1.5)]),
L('ms-ampere','2. Once round the current','2. 電流のまわりを 1 周する',
 r"""Now go the other way about it. Do not ask for the field at one point. Walk along a closed path, and at every step multiply the length of the step by the part of the field that points along it. Add everything up until you are back where you started.

Try: Drag the gold ball so that the path moves about the first rod, then off it, then round both rods. Change the shape as well.

The total does not care about the shape of the path, its size or its position. It is \(\mu_0\) times the current that passes through the path, and nothing else. A path that goes round no current gives zero, even in a strong field. This is Ampère's law. Turn your right hand so that the fingers follow the path: currents along the thumb count as positive, and currents the other way as negative.

Why should that be? Round one straight wire the field falls off as \(1/r\), while a circle grows as \(r\), so every circle collects the same amount. A step straight outwards collects nothing, because the field runs across it. Any path is made of small steps along circles and steps outwards, so only the angle counts, and once round is always one full turn.

The law is always true for steady currents, but it gives you the field only when symmetry helps. Round a single long rod the field must be equally strong all along a circle, so you can divide the total by the length of the circle. That also works inside the rod, where only part of the current is enclosed.""",
 r"""今度は逆の方向から考えます。1 点の磁場をたずねるのをやめて、閉じた経路に沿って歩きます。1 歩ごとに、歩幅に、その向きの磁場の成分を掛けます。出発点に戻るまで、これをすべて足します。

試す：金色の玉をドラッグして、経路を 1 本目の棒のまわりで動かし、棒から外し、2 本とも囲んでみてください。形も変えてください。

合計は、経路の形にも、大きさにも、位置にもよりません。経路の内側を通る電流の \(\mu_0\) 倍で、それだけです。電流を囲まない経路では、磁場が強くても合計は 0 です。これがアンペールの法則です。右手の指を経路の向きにそろえたとき、親指の向きの電流を正、逆向きの電流を負と数えます。

なぜこうなるのでしょうか。1 本のまっすぐな導線のまわりでは、磁場は \(1/r\) で弱まり、円周は \(r\) に比例して長くなるので、どの円でも集まる量は同じです。まっすぐ外へ向かう 1 歩では、磁場が横切るだけなので何も集まりません。どんな経路も、円に沿う小さな歩みと外へ向かう歩みからできています。だから効くのは角度だけで、1 周すれば必ずちょうど 1 回転です。

この法則は定常電流ならいつも成り立ちますが、磁場そのものが求まるのは対称性があるときだけです。長い棒が 1 本なら、円の上のどこでも磁場の強さは等しいはずなので、合計を円周の長さで割ればよいのです。これは棒の中でも使えます。そこでは、囲まれるのは電流の一部だけです。""",
 [('Ampère’s law','アンペールの法則',r"\oint\mathbf B\cdot d\boldsymbol\ell=\mu_0\,I_{\text{in}}"),
  ('Outside a long wire','長い導線の外',r"B=\frac{\mu_0I}{2\pi r}"),
  ('Inside a rod of radius a','半径 a の棒の中',r"B=\frac{\mu_0I\,r}{2\pi a^2}"),
  ('At every point','各点での形',r"\nabla\times\mathbf B=\mu_0\,\mathbf j")],
 r"A rod with radius \(0.5\) cm carries \(10\) A. On a circle of radius \(2\) cm the field is the same all the way round, so \(B\cdot2\pi\cdot0.02=4\pi\times10^{-7}\cdot10\) and \(B=100\ \mathrm{\mu T}\). The total for this circle, and for every other path once round the rod, is \(12.57\ \mathrm{\mu T\,m}\). At the surface of the rod the field is \(400\ \mathrm{\mu T}\). Halfway to its middle only a quarter of the current is enclosed by a circle half as long, which gives \(200\ \mathrm{\mu T}\).",
 r"半径 \(0.5\) cm の棒に \(10\) A が流れています。半径 \(2\) cm の円の上では磁場の強さがどこでも等しいので、\(B\cdot2\pi\cdot0.02=4\pi\times10^{-7}\cdot10\) から \(B=100\ \mathrm{\mu T}\) です。この円での合計は \(12.57\ \mathrm{\mu T\,m}\) で、棒を 1 周するほかのどの経路でも同じです。棒の表面では \(400\ \mathrm{\mu T}\) です。中心までの半分の所では、囲む電流が 4 分の 1、円周が半分になるので、\(200\ \mathrm{\mu T}\) です。",
 r"A total of zero does not mean that the field is zero on the path. And the field on the path is made by all the currents, also those outside it. They change the field at every step, but over the whole path their share cancels. If the current is not steady, for example while a capacitor is charging, the law needs one more term, which Maxwell added.",
 r"合計が 0 でも、経路の上の磁場が 0 とはかぎりません。また、経路の上の磁場は、外側の電流も含めたすべての電流がつくります。外側の電流は 1 歩ごとの磁場を変えますが、1 周すると打ち消し合います。コンデンサーを充電しているときのように電流が定常でない場合は、マクスウェルが加えたもう 1 つの項が必要です。",
 'A cable holds two wires that carry the same current in opposite directions. What does a path round the whole cable collect?','ケーブルの中に、同じ大きさの電流が逆向きに流れる 2 本の導線があります。ケーブル全体を囲む経路では、合計はいくらになりますか？',
 r"Zero, because the currents through the path add up to zero. This is why a clamp meter shows nothing when it is closed round a whole lamp cord, and has to be put round one wire.",
 r"0 です。経路を貫く電流の和が 0 だからです。クランプメーターを電気スタンドのコード全体にはさんでも何も表示されず、1 本だけにはさむ必要があるのはこのためです。",
 [p('I1',r'Current \(I_1\), left rod (A)',r'左の棒の電流 \(I_1\) (A)',-20,20,1,10),p('I2',r'Current \(I_2\), right rod (A)',r'右の棒の電流 \(I_2\) (A)',-20,20,1,-6),['path','Path','経路',0,2,1,0,[['circle','円'],['square','正方形'],['uneven','いびつな形']]],p('R','Size of the path (cm)','経路の大きさ (cm)',.3,4,.1,1.6),p('cx',r'Path center, \(x\) (cm)',r'経路の中心の \(x\) (cm)',-4,4,.1,-2),p('cy',r'Path center, \(y\) (cm)',r'経路の中心の \(y\) (cm)',-2.5,2.5,.1,-.3)]),
L('ms-potential','3. The vector potential, where there is no field','3. ベクトルポテンシャル：磁場のない所にもある場',
 r"""Magnetic field lines have no ends: as much flux leaves any closed surface as enters it. In formulas, the divergence of \(\mathbf B\) is zero. Whenever that is so, \(\mathbf B\) can be written as the curl of another field. That field is called the vector potential \(\mathbf A\).

Try: Drag the ring until it goes round the coil, then off to one side. Compare the total round the ring with the flux through it.

It is often easier to find than \(\mathbf B\) itself, because every piece of wire adds to \(\mathbf A\) in its own direction, with no cross product. Near a wire \(\mathbf A\) runs along with the current. Round a coil the current goes in circles, so \(\mathbf A\) does too.

Stokes' theorem gives its meaning: the total of \(\mathbf A\) round a closed ring is the magnetic flux through the ring. Now take a long coil. All its flux is inside, and outside \(\mathbf B\) is zero. But a ring drawn outside, round the coil, still has all that flux passing through it. So \(\mathbf A\) cannot be zero there. It runs round the coil and falls off as \(1/r\).

Is that only a trick of calculation? For the force on a charge, yes: only \(\mathbf B\) counts. But if the current changes, \(\mathbf A\) changes too, and a voltage appears in the ring although no field ever touched it. In quantum mechanics an electron that passes outside such a coil arrives with a shifted phase, which was measured after Aharonov and Bohm pointed it out in 1959.""",
 r"""磁力線には端がありません。どんな閉じた面でも、出ていく磁束と入ってくる磁束は同じです。式で書くと、\(\mathbf B\) の発散は 0 です。そのようなとき、\(\mathbf B\) は必ず別の場の回転として書けます。その場をベクトルポテンシャル \(\mathbf A\) といいます。

試す：輪をドラッグしてコイルを囲ませ、次に横へ外してください。輪に沿った合計と、輪を貫く磁束を比べてみてください。

\(\mathbf A\) は \(\mathbf B\) より求めやすいことがよくあります。導線の小片が、外積なしに、それ自身の向きに寄与するからです。導線の近くでは \(\mathbf A\) は電流と同じ向きです。コイルでは電流が円を描くので、\(\mathbf A\) も円を描きます。

意味を与えるのはストークスの定理です。閉じた輪に沿った \(\mathbf A\) の合計は、輪を貫く磁束に等しくなります。ここで長いコイルを考えます。磁束はすべて中にあり、外では \(\mathbf B\) は 0 です。しかし、外側でコイルを囲む輪は、やはりその磁束の全部に貫かれています。したがって、そこで \(\mathbf A\) は 0 ではありえません。コイルのまわりを回り、\(1/r\) で弱まります。

これは計算上の工夫にすぎないのでしょうか。電荷が受ける力については、そのとおりです。効くのは \(\mathbf B\) だけです。しかし電流が変化すると \(\mathbf A\) も変化し、磁場が一度も触れていない輪に電圧が生じます。さらに量子力学では、このようなコイルの外を通った電子の位相がずれます。1959 年にアハラノフとボームが指摘し、その後の実験で測定されました。""",
 [('The potential gives the field','磁場との関係',r"\mathbf B=\nabla\times\mathbf A"),
  ('Total round a ring','輪に沿った合計',r"\oint\mathbf A\cdot d\boldsymbol\ell=\Phi"),
  ('From the pieces of wire','導線の小片から',r"\mathbf A=\frac{\mu_0I}{4\pi}\oint\frac{d\boldsymbol\ell}{r}"),
  ('Inside a long coil','長いコイルの中',r"A=\frac{B\,r}{2}"),
  ('Outside a long coil','長いコイルの外',r"A=\frac{B\,a^2}{2r}=\frac{\Phi}{2\pi r}")],
 r"A long coil has \(10\) turns per cm, radius \(a=1.2\) cm and a current of \(3\) A. Inside, \(B=\mu_0nI=4\pi\times10^{-7}\cdot1000\cdot3=3.77\ \mathrm{mT}\). The flux is \(B\cdot\pi a^2=3.77\times10^{-3}\cdot4.524\times10^{-4}=1.705\ \mathrm{\mu Wb}\). At \(r=3\) cm there is no field, but \(A=\Phi/(2\pi r)=9.05\ \mathrm{\mu T\,m}\). If the current is switched off evenly within \(1\) ms, a ring round the coil has a voltage of \(1.705\ \mathrm{mV}\) during that time.",
 r"長いコイルが 1 cm あたり \(10\) 回巻きで、半径は \(a=1.2\) cm、電流は \(3\) A です。中では \(B=\mu_0nI=4\pi\times10^{-7}\cdot1000\cdot3=3.77\ \mathrm{mT}\) です。磁束は \(B\cdot\pi a^2=3.77\times10^{-3}\cdot4.524\times10^{-4}=1.705\ \mathrm{\mu Wb}\) です。\(r=3\) cm では磁場は 0 ですが、\(A=\Phi/(2\pi r)=9.05\ \mathrm{\mu T\,m}\) です。電流を \(1\) ms の間に一定の割合で 0 にすると、コイルを囲む輪にはその間 \(1.705\ \mathrm{mV}\) の電圧が生じます。",
 r"\(\mathbf A\) is not the only field with this curl. Add the gradient of any function and \(\mathbf B\) stays the same, and so does the total round every ring. The arrows here show the usual choice, whose divergence is zero. The experiment uses a coil without end. A real one has a weak field outside, where its flux returns.",
 r"この回転をもつ場は \(\mathbf A\) だけではありません。どんな関数の勾配を足しても \(\mathbf B\) は変わらず、どの輪に沿った合計も変わりません。ここでは、発散が 0 になるふつうの選び方を矢印で示しています。実験では限りなく長いコイルを考えています。実際のコイルでは、磁束が戻ってくるので外にも弱い磁場があります。",
 'The ring lies wholly outside the coil, beside it. Why is the total round the ring zero, although \\(\\mathbf A\\) is not?','輪がコイルの横に、完全に外れて置かれています。\\(\\mathbf A\\) は 0 ではないのに、輪に沿った合計が 0 なのはなぜですか？',
 r"No flux passes through the ring. On the side near the coil the ring runs one way through the arrows, on the far side the other way. Outside the coil the total depends only on the angle through which you have gone round the axis. Both sides cover the same angle, in opposite directions, so they cancel exactly.",
 r"輪を貫く磁束がないからです。コイルに近い側と遠い側では、輪の向きが矢印に対して逆になります。コイルの外では、集まる量は軸のまわりを進んだ角度だけで決まります。近い側と遠い側は同じ角度を逆向きに進むので、ちょうど打ち消し合います。",
 [p('I',r'Current \(I\) (A)',r'電流 \(I\) (A)',-5,5,.5,3),p('a',r'Radius of the coil \(a\) (cm)',r'コイルの半径 \(a\) (cm)',.8,2,.1,1.2),p('R','Radius of the ring (cm)','輪の半径 (cm)',.5,2.5,.1,2.4),p('cx',r'Ring center, \(x\) (cm)',r'輪の中心の \(x\) (cm)',-4,4,.1,.8),p('cy',r'Ring center, \(y\) (cm)',r'輪の中心の \(y\) (cm)',-2,2,.1,-.4)])])
