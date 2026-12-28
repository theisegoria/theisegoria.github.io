# Addition by hand: the electrocardiogram (exec'd by build.py). All three labs are 3D. First entry of the Physiology subject.
extra_sources['ecg-leads']=('B. Surawicz and others · AHA/ACCF/HRS recommendations for the standardization and interpretation of the electrocardiogram, part III, Circulation 119 (2009) e235–e240','https://doi.org/10.1161/CIRCULATIONAHA.108.191095')
extra_sources['ecg-timing']=('Frank G. Yanowitz · ECG Learning Center, University of Utah: Characteristics of the normal ECG','https://ecg.utah.edu/lesson/3')
add_expansion('electrocardiogram','The electrocardiogram: one turning arrow, twelve views','心電図：回る 1 本の矢印を 12 の方向から見る',r"""Every heartbeat is started by electricity. A small patch of cells at the top of the right atrium fires, and a wave of excitation runs from cell to cell until the whole heart has been told to contract. The tissues of the body conduct, so a trace of that wave reaches the skin, about a thousandth of a volt, and an electrocardiogram writes it down.

The record looks like a code of bumps and spikes, one pattern for each lead. There is only one event behind all of them. At any instant the edge between excited and resting muscle acts like a single arrow, which grows, swings round and fades within a tenth of a second. Each lead draws the shadow of that arrow on its own direction, and the twelve leads are twelve directions.

These experiments build the arrow from the excitation of a solid model heart, turn it into the leads and read the axis back, then follow the signal along its wiring to see what the intervals measure and what changes when a branch is cut. They explain where the shapes come from; they are not a guide to diagnosis.""",r"""心臓の拍動は、どれも電気で始まります。右心房の上にある小さな細胞の集まりが興奮し、その波が細胞から細胞へ伝わって、心臓全体に収縮の合図が届きます。体の組織は電気を通すので、この波の跡が皮膚まで届きます。大きさは 1000 分の 1 ボルトほどで、心電図はそれを書き取ったものです。

記録は、山と棘の暗号のように見え、誘導ごとに形が違います。しかし、その後ろにある出来事は一つだけです。どの瞬間にも、興奮した筋肉とまだ興奮していない筋肉の境目は、1 本の矢印のように働きます。矢印は 0.1 秒ほどの間に伸び、向きを変え、消えていきます。それぞれの誘導は、自分の方向に落ちた矢印の影を描いていて、12 誘導とは 12 の方向のことです。

ここでの実験では、立体の模型の心臓の興奮から矢印を組み立て、それを誘導に変えて軸を読み戻し、さらに信号を配線に沿って追い、間隔が何を測っているのか、枝が切れると何が変わるのかを見ます。波形がどこから来るのかを説明するためのもので、診断の手引きではありません。""",'physiology','Vectors and the dot product, electric potential, the action potential','ベクトルと内積、電位、活動電位','R. S. MacLeod · Electrocardiography: the lead system and the heart vector, lecture notes, University of Utah','https://www.sci.utah.edu/~macleod/bioen/be6460/notes/W12-ECG.pdf',[
L('ecg-vector','1. A wave that points','1. 向きをもつ波',
 r"""A resting heart cell holds its inside about 90 mV below the outside. Excitation flips that for a third of a second. A muscle that is all at rest, or all excited, is the same everywhere and sends nothing to the skin. Only the edge between the two shows, and it acts like a sheet of tiny batteries that all face the muscle still waiting.

Try: Drag the gold point through the beat, then stop on the tall wave and drag the ball round the ring until the trace is flat.

Add up every patch of that sheet as an arrow and you have the heart vector. Patches that face opposite ways cancel. The left ventricle is a thick cup excited from the inside outward, so most of its front cancels against the opposite wall, and what is left points through the open side of the cup and toward the thicker, later parts.

An electrode far away feels only the part of the arrow that points at it. That one rule gives the whole trace: up when the wave comes toward the electrode, down when it goes away, nothing when it passes at right angles.

The last bump is a surprise. Recovery turns the voltage back, so its arrow should be reversed, yet the T wave usually points the same way as the QRS. It does because the cells excited last recover first.""",
 r"""休んでいる心筋細胞の内側は、外側より約 90 mV 低く保たれています。興奮すると、これが約 3 分の 1 秒の間、ひっくり返ります。全部が休んでいる筋肉も、全部が興奮している筋肉も、どこも同じなので、皮膚には何も届きません。見えるのは両者の境目だけで、まだ待っている筋肉の方を向いた、小さな電池の並んだ膜のように働きます。

試す：金色の点をドラッグして拍の中を動かしてください。次に、高い波のところで止め、波形が平らになるまで球を輪に沿ってドラッグしてください。

膜の小さな部分をそれぞれ矢印として足し合わせたものが、心臓ベクトルです。反対を向いた部分は打ち消し合います。左心室は厚いカップの形をしていて、内側から外側へ興奮するので、前線の大部分は向かいの壁と打ち消し合います。残りは、カップの口の側と、厚くて遅れて興奮する部分の方を向きます。

遠くの電極が感じるのは、矢印のうち自分の方を向いた成分だけです。この規則一つで波形がすべて決まります。波が電極に近づくときは上、遠ざかるときは下、直角に通り過ぎるときは何も出ません。

最後の山は意外です。回復では電圧が元に戻るので、矢印は逆を向くはずですが、T 波はふつう QRS と同じ向きです。最後に興奮した細胞が、最初に回復するからです。""",
 [('Heart vector','心臓ベクトル',r"\mathbf D=-\sigma_i\int\nabla V_m\,dv"),
  ('The same, as a front','前線で表すと',r"\mathbf D=\sigma_i\,\Delta V\int_{\rm front}\mathbf n\,dS"),
  ('What a lead reads','誘導の読み',r"\Phi=\mathbf L\cdot\mathbf D=|\mathbf L|\,|\mathbf D|\cos\theta"),
  ('All excited, or all at rest','全部が興奮、または全部が休止',r"\nabla V_m=0\ \Rightarrow\ \mathbf D=0")],
 r'Take the instant 34 ms after the ventricles begin. The vector is \((0.94,\,0.67,\,-0.56)\) mV toward the left, the back and the head, so it points left, back and toward the feet, and its length is 1.28 mV. Lead II looks along \((\tfrac12,\,0,\,-0.866)\), and the shadow is \(0.5\times0.943+0.866\times0.561=0.96\) mV, because the angle between them is 42°. The whole front adds up to a net area of 18 cm². In the flat stretch before the T wave the vector is less than a ten-thousandth of a millivolt.',
 r'心室の興奮が始まってから 34 ms 後の瞬間を考えます。ベクトルは、左、背中、頭の方向に \((0.94,\,0.67,\,-0.56)\) mV なので、左、後ろ、足の方を向いていて、長さは 1.28 mV です。II 誘導は \((\tfrac12,\,0,\,-0.866)\) の方向から見るので、影は \(0.5\times0.943+0.866\times0.561=0.96\) mV です。両者のなす角は 42° です。前線全体を足し合わせると、正味 18 cm² になります。T 波の前の平らな部分では、ベクトルは 1 万分の 1 ミリボルトもありません。',
 r'The heart is a model: two chambers of average adult size, muscle cut into 3 mm cubes, and one shape of action potential whose length falls steadily with the time of excitation. The starting points of the wave follow the maps of Durrer and others (Circulation 41, 1970). The scale is set so that the mean QRS vector is 0.45 mV, between the averages of 0.41 mV for young women and 0.50 mV for young men (Scherptong and others, J. Electrocardiol. 41, 2008). The body is taken as a uniform conductor and the leads as distant, and the small wave of recovering atria is left out.',
 r'この心臓は模型です。成人の平均的な大きさの 2 つの心室を 3 mm の立方体に分け、活動電位の形は 1 種類で、興奮が遅いほど一定の割合で短くしています。波の出発点は、デュラーらの地図（Circulation 41, 1970）に合わせました。縮尺は、QRS の平均ベクトルが 0.45 mV になるように決めています。若い女性の平均 0.41 mV と若い男性の平均 0.50 mV の間です（Scherptong ら, J. Electrocardiol. 41, 2008）。体は一様な導体、誘導は十分に遠いものとし、心房の回復による小さな波は省いています。',
 'Why is the trace flat just after the QRS, when every cell of the ventricles is excited?','QRS の直後、心室のすべての細胞が興奮しているのに、波形が平らなのはなぜですか？',
 r'The trace records differences between one part of the muscle and another. When all of the cells are at the same voltage there is no edge, the gradient is zero everywhere, and the heart vector vanishes.',
 r'波形が記録するのは、筋肉の場所による電圧の違いだからです。すべての細胞が同じ電圧になると境目がなくなり、勾配はどこでもゼロで、心臓ベクトルは消えます。',
 [p('t','Time in the beat (ms)','拍の中の時刻（ms）',0,600,2,204),c('plane','Plane of the ring','輪の面',0,1,1,0,[['Frontal (limb leads)','前額面（肢誘導）'],['Horizontal (chest leads)','水平面（胸部誘導）']]),p('a','Direction of the electrode (degrees)','電極の方向（度）',-180,180,5,60)]),
L('ecg-leads','2. Three electrodes and an axis','2. 三つの電極と軸',
 r"""An electrode alone reads nothing. A voltage is always a difference, so a lead is a pair: lead I is the left arm minus the right arm. Three electrodes give three pairs, and Einthoven drew them as the sides of a triangle with the heart in the middle. Go round the triangle and the differences must add up, which is why lead I plus lead III is lead II at every instant.

Try: Drag the gold point on the circle to turn the heart and find where lead I changes from mostly up to mostly down.

Three more leads come free. Compare one electrode with the average of the other two and you look from a corner of the triangle toward the middle of the opposite side: aVR, aVL and aVF. The six directions now split the frontal plane into steps of 30 degrees.

Reading backward is the useful part. Lead I gives the horizontal shadow of the mean QRS arrow and aVF the vertical one, and two shadows fix the arrow. Its direction is the axis. Zero points to the patient’s left and positive angles turn toward the feet.

The frontal plane cannot tell front from back. For that, six electrodes sit across the chest, each compared with the average of the three limbs. V1 lies over the right ventricle and sees most of the wave leave; V6 lies on the left side and sees it come.""",
 r"""電極は一つだけでは何も読めません。電圧はいつも差なので、誘導は電極の組です。I 誘導は、左腕から右腕を引いたものです。三つの電極から三つの組ができ、アイントホーフェンはそれを、心臓を中心に置いた三角形の辺として描きました。三角形を一周すると差の合計が合わなければならないので、どの瞬間にも I 誘導と III 誘導の和は II 誘導になります。

試す：円の上の金色の点をドラッグして心臓を回し、I 誘導が主に上向きから主に下向きに変わるところを探してください。

さらに三つの誘導が手に入ります。一つの電極を残り二つの平均と比べると、三角形の角から向かいの辺の中点を見る方向になります。aVR、aVL、aVF です。これで六つの方向が、前額面を 30 度ずつに分けます。

役に立つのは、逆向きに読むことです。I 誘導は QRS の平均の矢印の水平な影、aVF は垂直な影を与え、二つの影で矢印が決まります。その向きが軸です。0 度は患者の左で、正の角度は足の方へ回ります。

前額面では前と後ろが区別できません。そこで胸に六つの電極を並べ、それぞれを四肢の三つの平均と比べます。V1 は右心室の上にあり、波の大部分が遠ざかるのを見ます。V6 は左側にあり、近づくのを見ます。""",
 [('Einthoven’s law','アイントホーフェンの法則',r"\begin{aligned}\mathrm I&=\Phi_{LA}-\Phi_{RA}\\\mathrm{II}&=\Phi_{LL}-\Phi_{RA}\\\mathrm{III}&=\Phi_{LL}-\Phi_{LA}\\\mathrm I+\mathrm{III}&=\mathrm{II}\end{aligned}"),
  ('An augmented lead','増高肢誘導',r"\mathrm{aVF}=\Phi_{LL}-\tfrac12(\Phi_{LA}+\Phi_{RA})"),
  ('The axis','軸',r"\tan\alpha=\frac{2}{\sqrt3}\,\frac{\mathrm{aVF}}{\mathrm I}"),
  ('A chest lead','胸部誘導',r"\begin{aligned}V_k&=\Phi_k\\&\quad-\tfrac13(\Phi_{RA}+\Phi_{LA}+\Phi_{LL})\end{aligned}")],
 r'Measure the net area of the QRS, above the line minus below. In the starting position lead I has 25.8 mV ms and aVF 13.7. Then \(\tan\alpha=1.155\times13.7/25.8=0.613\) and the axis is 31.5°, inside the normal range from −30° to 90°. Forgetting the factor \(2/\sqrt3\) would give 28.0°. Turn the heart by −75° and the areas become 22.0 and −18.0, so the axis is −43.5°, left axis deviation. A quick test needs no numbers: if I and aVF are both mostly upward, the axis lies between 0° and 90°.',
 r'QRS の正味の面積、つまり基線より上の面積から下の面積を引いたものを測ります。はじめの位置では、I 誘導が 25.8 mV ms、aVF が 13.7 mV ms です。すると \(\tan\alpha=1.155\times13.7/25.8=0.613\) で、軸は 31.5° です。正常範囲の −30° から 90° に入っています。係数 \(2/\sqrt3\) を忘れると 28.0° になります。心臓を −75° 回すと、面積は 22.0 と −18.0 になり、軸は −43.5° で左軸偏位です。数を使わない見分け方もあります。I と aVF がどちらも主に上向きなら、軸は 0° と 90° の間です。',
 r'The equal-sided triangle is Einthoven’s idealization. In a real body the heart is off center, the lungs conduct poorly and the measured lead vectors are not equal, so an axis is good to several degrees at best. The chest leads here depend only on direction. Real ones are close to the heart and give extra weight to the muscle beneath them, which makes V2 to V4 taller than in this figure. Limits for the axis are those of the 2009 AHA/ACCF/HRS statement for adults: normal from −30° to 90°, left beyond −30°, right beyond 90°.',
 r'辺の等しい三角形は、アイントホーフェンの理想化です。実際の体では、心臓は中心からずれ、肺は電気を通しにくく、測定した誘導ベクトルは等しくないので、軸の精度はよくても数度です。この図の胸部誘導は、方向だけで決まります。実際の電極は心臓に近く、真下の筋肉を余分に重く見るので、V2 から V4 の波はこの図より高くなります。軸の限界は、2009 年の AHA/ACCF/HRS の声明にある成人の値です。正常は −30° から 90°、−30° を超えると左、90° を超えると右です。',
 'Lead I is 0.6 mV and lead II is 0.9 mV at some instant. What is lead III, and why?','ある瞬間に I 誘導が 0.6 mV、II 誘導が 0.9 mV です。III 誘導はいくらで、それはなぜですか？',
 r'It is 0.3 mV. The three leads are differences taken round a closed triangle, so lead I plus lead III must equal lead II.',
 r'0.3 mV です。三つの誘導は、閉じた三角形を一周して取った差なので、I 誘導と III 誘導の和は II 誘導に等しくなければなりません。',
 [c('view','Leads','誘導',0,1,1,0,[['Limb leads','肢誘導'],['Chest leads','胸部誘導']]),p('rot','Turn the heart in the frontal plane (degrees)','前額面で心臓を回す角度（度）',-90,90,5,0)]),
L('ecg-timing','3. The wiring behind the intervals','3. 間隔の裏にある配線',
 r"""Muscle passes excitation along by itself, at about half a meter per second in the atria. That is too slow for the big ventricles, so they have their own wiring: a bundle that crosses from the floor of the atria into the septum, two branches, and a net of fibers under the inner surface that carry the signal at up to 4 m/s.

Try: Drag the gold point on the strip to lengthen the delay in the AV node. Then cut the left branch and compare V1 and V6.

Between atria and ventricles there is one crossing, the AV node, and it is slow, about 0.05 m/s. That is most of the PR interval. The wait lets the atria empty before the ventricles contract.

The width of the QRS measures how well the wiring works. With both branches, all of the inner surface is reached almost at once and the ventricles are done in under a tenth of a second. Cut a branch and that side must wait for the wave to creep across through ordinary muscle. The QRS grows wide, and its last part points toward the side that was reached late.

The QT interval runs from the first excitation to the last recovery. It shortens as the heart speeds up, so it is usually corrected to what it would be at 60 beats a minute. The two usual formulas disagree, more so the further the rate is from 60.""",
 r"""筋肉は自分で興奮を伝えます。心房では毎秒およそ 0.5 m です。大きな心室にはこれでは遅すぎるので、専用の配線があります。心房の底から中隔へ渡る束、2 本の脚、そして内側の面の下に広がる線維の網で、信号を最大で毎秒 4 m ほどの速さで運びます。

試す：波形の上の金色の点をドラッグして、房室結節での遅れを長くしてください。次に左脚を切り、V1 と V6 を比べてください。

心房と心室の間の渡り口は一つだけです。それが房室結節で、毎秒約 0.05 m と遅く、PR 間隔の大部分を占めます。この待ち時間に、心室が収縮する前に心房が中身を送り終えます。

QRS の幅は、配線の働きぐあいを示します。両方の脚が働いていれば、内側の面のほぼ全体に同時に信号が届き、心室は 0.1 秒かからずに興奮し終えます。脚を 1 本切ると、その側は、波がふつうの筋肉をゆっくり渡ってくるのを待たなければなりません。QRS は幅広くなり、その最後の部分は、遅れて届いた側を向きます。

QT 間隔は、最初の興奮から最後の回復までです。心臓が速くなると短くなるので、ふつうは毎分 60 拍のときの値に補正します。よく使われる 2 つの式は一致せず、心拍数が 60 から離れるほど差が開きます。""",
 [('What PR is made of','PR の内訳',r"\begin{aligned}t_{PR}={}&t_{\rm atria}+t_{\rm AV\ node}\\&{}+t_{\rm bundle\ and\ fibers}\end{aligned}"),
  ('Time along a path','経路にかかる時間',r"t=\int\frac{ds}{v}"),
  ('Bazett','バゼットの式',r"QT_c=\frac{QT}{\sqrt{RR/1\,\mathrm s}}"),
  ('Fridericia','フリデリシアの式',r"QT_c=\frac{QT}{\sqrt[3]{RR/1\,\mathrm s}}"),
  ('Heart rate','心拍数',r"HR=\frac{60\ \mathrm s}{RR}")],
 r'The signal reaches the AV node after 45 ms, spends 80 ms there and 45 ms in the bundle and fibers: \(45+80+45=170\) ms, inside the usual 120 to 200. The QRS lasts 82 ms. At 100 beats a minute \(RR=0.6\) s and QT is 354 ms, so Bazett gives \(354/\sqrt{0.6}=457\) ms and Fridericia \(354/\sqrt[3]{0.6}=420\) ms, for a heart that measures 400 ms at 60 beats a minute. Cutting the right branch widens the QRS to 141 ms, cutting the left to 153.',
 r'信号は 45 ms で房室結節に届き、そこで 80 ms、束と線維で 45 ms を費やします。\(45+80+45=170\) ms で、ふつうの範囲の 120 から 200 ms に入ります。QRS は 82 ms です。毎分 100 拍では \(RR=0.6\) s、QT は 354 ms なので、毎分 60 拍で 400 ms を示すこの心臓に対して、バゼットの式は \(354/\sqrt{0.6}=457\) ms、フリデリシアの式は \(354/\sqrt[3]{0.6}=420\) ms を与えます。右脚を切ると QRS は 141 ms、左脚を切ると 153 ms に広がります。',
 r'Usual adult limits: PR 120 to 200 ms and QRS up to 100 ms (Utah), with a QRS above 110 ms counted as abnormal and one of 120 ms or more as a complete branch block (AHA/ACCF/HRS part III, 2009). A corrected QT of 450 ms or more in men and 460 ms or more in women counts as long (part IV, 2009), and that statement recommends linear regression formulas in place of Bazett’s. Conduction speeds are from R. Klabunde’s cvphysiology.com; the time in the AV node, 60 to 125 ms, and in the bundle and fibers, 35 to 55 ms, from Brown University course notes. In real hearts QT lags behind a change of rate, and a block usually comes with changes in the muscle that this model leaves out. The speeds on a cut side were chosen so that V1 and V6 show the published pattern of each block. Two details still differ: in real records a right block often turns the T wave of V1 upside down, and a left block shows no first dip in V5.',
 r'成人のふつうの限界は、PR が 120 から 200 ms、QRS が 100 ms まで（ユタ大学）です。QRS が 110 ms を超えると異常、120 ms 以上なら完全な脚ブロックとされます（AHA/ACCF/HRS 第 3 部、2009 年）。補正 QT は、男性で 450 ms 以上、女性で 460 ms 以上を延長とします（第 4 部、2009 年）。同じ声明は、バゼットの式の代わりに線形回帰の式を使うよう勧めています。伝導の速さは R. Klabunde の cvphysiology.com、房室結節の 60 から 125 ms と、束と線維の 35 から 55 ms は、ブラウン大学の講義資料によります。実際の心臓では、QT は心拍数の変化に遅れて従い、ブロックには、この模型が省いている筋肉の変化が伴うのがふつうです。切れた側の伝導の速さは、V1 と V6 に各ブロックの典型的な形が現れるように選びました。それでも 2 つの違いが残ります。実際の記録では、右脚ブロックで V1 の T 波が下向きになることが多く、左脚ブロックの V5 には最初の小さな下向きの波がありません。',
 'Why does a block in one branch make the QRS wider but leave the PR interval alone?','一方の脚が切れると QRS が広がるのに、PR 間隔が変わらないのはなぜですか？',
 r'The other branch still delivers the signal on time, so the ventricles begin when they always did. Only the end is late, because the cut side has to be reached through ordinary muscle.',
 r'もう一方の脚が信号を時間どおりに届けるので、心室の興奮はいつもと同じ時刻に始まります。遅れるのは終わりだけで、切れた側へは、ふつうの筋肉を通って届かなければならないからです。',
 [c('block','Conducting system','刺激伝導系',0,2,1,0,[['Whole','正常'],['Right branch cut','右脚を切断'],['Left branch cut','左脚を切断']]),p('hr','Heart rate (beats per minute)','心拍数（毎分）',40,150,5,60),p('ah','Time in the AV node (ms)','房室結節での時間（ms）',50,300,5,80)])])
