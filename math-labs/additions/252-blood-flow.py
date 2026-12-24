# Addition by hand: blood flow (exec'd by build.py). All three labs are 3D.
add_expansion('blood-flow','Blood flow: pressure, pulse and narrowed vessels','血流：血圧・脈波・狭窄',r"""The heart does not pour, it throws. Some seventy times a minute it flings a small cupful of blood into the aorta and then does nothing at all for more than half of the beat. Yet in the smallest vessels, where oxygen is handed over, the flow never stops. Something between the heart and the capillaries turns a string of jolts into a stream.

That something is the elasticity of the arteries, and it explains more than the smoothing. It sets the difference between the two numbers of a blood pressure reading. It carries the pulse you feel at the wrist, a wave in the wall that arrives long before the blood that caused it. And when a plaque narrows an artery, the same balance of pressure, friction and speed decides how much blood still gets through, and why the trouble can stay hidden for years.

These experiments take the three in turn, each with a vessel cut open beside its graph. They explain mechanisms and are not advice about anyone’s health.""",r"""心臓は注ぐのではなく、投げ出します。1 分間に約 70 回、小さなカップほどの血液を大動脈へ放り込み、拍の半分以上の間は何もしません。それなのに、酸素を受け渡す最も細い血管では、流れが止まることがありません。心臓と毛細血管の間の何かが、断続的な衝撃を一本の流れに変えているのです。

それは動脈の弾性です。弾性が説明するのは、流れをなめらかにすることだけではありません。血圧の 2 つの数字の差を決めます。手首で触れる脈を運びます。脈は壁を伝わる波で、もとになった血液よりずっと先に届きます。そして、プラークが動脈を狭めたとき、圧力、摩擦、速さの同じつり合いが、どれだけの血液がまだ通れるか、なぜ異常が何年も隠れていられるのかを決めます。

ここでの実験では、この 3 つを順に、切り開いた血管とそのグラフを並べて調べます。しくみを説明するもので、個人の健康についての助言ではありません。""",'physics','Pressure and flow in a tube, resistance, exponential decay, energy in a moving fluid','管の中の圧力と流れ、抵抗、指数関数的な減衰、動く流体のエネルギー','N. Westerhof, J.-W. Lankhaar and B. E. Westerhof · The arterial Windkessel, Medical and Biological Engineering and Computing 47 (2009) 131–141 (open access)','https://link.springer.com/article/10.1007/s11517-008-0359-2',[
L('bf-windkessel','1. The aorta as a spring','1. ばねとしての大動脈',
 r"""Old fire engines had a hand pump that gave water in spurts and a dome of trapped air that turned the spurts into a steady jet. The aorta does the same work with elastic walls. While the ventricle ejects, blood enters faster than the small vessels let it out, and the surplus stretches the wall. When the valve shuts, the wall springs back and goes on pushing.

Try: Make the aorta stiffer by dragging the gold point to the left, and watch the two numbers of the blood pressure move apart.

Two properties settle the pressure. Compliance is how much blood the arteries take in for each extra mmHg. Resistance is what the small vessels demand for each unit of flow. During the pause after each beat the pressure decays with the time constant \(RC\), about a second and a half here, too long for it to fall far before the next beat arrives.

The mean pressure is set by flow and resistance alone. What a stiff aorta changes is the swing about that mean. The heart then has to push against a higher peak, and the coronary arteries, which fill mainly while the heart rests, are fed at a lower pressure.""",
 r"""昔の消防ポンプは、手押しで断続的に水を送り、閉じ込めた空気のドームがそれを一定の噴流に変えていました。大動脈は同じ仕事を弾性のある壁で行います。心室が血液を送り出す間、血液は細い血管から出ていくより速く入ってきて、余った分が壁を伸ばします。弁が閉じると、壁は縮んで血液を押し続けます。

試す：金色の点を左へドラッグして大動脈を硬くし、血圧の 2 つの数字が離れていくのを見てください。

圧力を決めるのは 2 つの性質です。コンプライアンスは、圧力が 1 mmHg 上がるごとに動脈が受け入れる血液の量です。抵抗は、流れ 1 単位あたりに細い血管が必要とする圧力です。拍と拍の間、圧力は時定数 \(RC\) で減衰します。ここでは約 1.5 秒で、次の拍が来るまでに大きく下がるには長すぎる時間です。

平均の圧力は、流量と抵抗だけで決まります。硬い大動脈が変えるのは、その平均を中心とした振れ幅です。心臓はより高い圧力に逆らって押し出さなければならず、主に心臓が休む間に流れる冠動脈は、より低い圧力で養われます。""",
 [('Volume balance','体積の収支',r"C\frac{dP_c}{dt}=Q_{\rm in}(t)-\frac{P_c}{R}"),
  ('Pressure at the root','大動脈起始部の圧力',r"P=P_c+Z_cQ_{\rm in}"),
  ('Between beats','拍の合間',r"P(t)=P(t_0)\,e^{-(t-t_0)/RC}"),
  ('Mean pressure','平均血圧',r"\bar P=(R+Z_c)\,\bar Q\approx R\,\bar Q"),
  ('Pulse pressure','脈圧',r"P_{\rm sys}-P_{\rm dia}\approx\frac{\text{stored volume}}{C}")],
 r'With 75 mL a beat at 70 beats a minute, \(C=1.5\) mL/mmHg and \(R=1.0\) mmHg s/mL, the model gives 117/71 mmHg about a mean of 93. At the end of ejection 50 of the 75 mL are parked in the wall. Reduce the compliance to 0.6 and the reading becomes 141/50, with the mean unchanged. Raise the resistance by half instead and both numbers climb together.', r'毎分 70 拍、1 回 75 mL、\(C=1.5\) mL/mmHg、\(R=1.0\) mmHg s/mL のとき、モデルは平均 93 mmHg のまわりで 117/71 mmHg を与えます。駆出の終わりには、75 mL のうち 50 mL が壁にためられています。コンプライアンスを 0.6 に下げると 141/50 になり、平均は変わりません。代わりに抵抗を 1.5 倍にすると、両方の数字がそろって上がります。',
 r'One compliance stands for the whole arterial tree, so pressure is the same everywhere at once and there is no traveling wave; the next experiment puts that back. The shape of the outflow from the heart is a smooth curve of realistic length, not a measurement, and it does not change with the load, although a real heart’s would. \(Z_c\) is fixed at 0.06 mmHg s/mL, 6% of the default resistance. The valves, the atrium and the folding of the vessels into one plane are schematic.',
 r'動脈全体を一つのコンプライアンスで表しているので、圧力はどこでも同時に同じになり、伝わる波はありません。波は次の実験で扱います。心臓から出る流れの形は、現実的な長さのなめらかな曲線で、測定値ではなく、負荷によっても変わりません。実際の心臓では変わります。\(Z_c\) は 0.06 mmHg s/mL、既定の抵抗の 6% に固定しています。弁、心房、血管を一つの平面に並べた配置は模式的です。',
 'With age the aorta may lose more than half of its compliance. Why does systolic pressure rise while diastolic pressure falls?','年をとると、大動脈はコンプライアンスの半分以上を失うことがあります。収縮期血圧が上がり、拡張期血圧が下がるのはなぜですか？',
 r'The same stroke volume stretched into a stiffer vessel raises its pressure more, so the peak climbs. A stiff vessel also empties with a shorter time constant \(RC\), so by the next beat the pressure has fallen further. The mean, set by flow and resistance, stays where it was.',
 r'同じ 1 回拍出量でも、硬い血管に押し込むと圧力は大きく上がるので、最高血圧が上がります。また、硬い血管は時定数 \(RC\) が短く、次の拍までに圧力がより大きく下がります。流量と抵抗で決まる平均は変わりません。',
 [p('C',r'Compliance \(C\) (mL/mmHg)',r'コンプライアンス \(C\)（mL/mmHg）',0.3,2.5,0.05,1.5),p('R',r'Resistance \(R\) (mmHg s/mL)',r'抵抗 \(R\)（mmHg s/mL）',0.5,1.8,0.05,1),p('hr','Heart rate (beats per minute)','心拍数（毎分）',45,130,1,70),p('sv','Stroke volume (mL)','1 回拍出量（mL）',40,95,1,75)]),
L('bf-pulse-wave','2. The pulse outruns the blood','2. 脈は血液を追い越す',
 r"""Put a finger on your wrist. The beat you feel left the heart about a tenth of a second ago; the blood that left with it is still in the chest. What reached your finger is a wave: a bulge in the wall that stretches the next bit of wall, which stretches the next.

Try: Drag the gold point on the diagram to run time, and compare how far the pulse and the red cell have gone.

The speed is a contest between the stiffness of the wall, which hurries the bulge along, and the inertia of the blood, which has to be moved aside. For a healthy aorta it comes to about 5 meters a second, and stiff arteries carry it faster, which is why doctors measure it as a sign of aging vessels.

Where an artery divides, the wave meets a new impedance. If the branches together do not match the parent, part of the wave turns back. Across the vessel the flow has structure too. In a wide artery the core is too heavy to follow each beat closely, so it moves as a plug, late, while the slower blood near the wall has already turned round.""",
 r"""手首に指を当ててみてください。感じる拍は約 0.1 秒前に心臓を出ましたが、一緒に出た血液はまだ胸の中にあります。指に届いたのは波です。壁のふくらみが隣の壁を伸ばし、それがまた隣を伸ばします。

試す：図の金色の点をドラッグして時間を進め、脈と赤血球がそれぞれどこまで進んだかを比べてください。

波の速さは、ふくらみを先へ急がせる壁の硬さと、押しのけなければならない血液の慣性との競争で決まります。健康な大動脈では毎秒約 5 メートルで、硬い動脈ほど速く伝わります。そのため医師は、血管の老化の目印としてこの速さを測ります。

動脈が枝分かれするところで、波は新しいインピーダンスに出会います。枝を合わせたものが元の血管と釣り合わないと、波の一部が折り返します。血管を横切る方向にも、流れには構造があります。太い動脈の中心部は重くて拍動に素早くついていけず、ひとまとまりになって遅れて動きます。その間に、壁ぎわの遅い血液はもう向きを変えています。""",
 [('Speed of the pulse','脈波の速さ',r"c=\sqrt{\frac{Eh}{2\rho r}}"),
  ('Pressure and flow in the wave','波の中の圧力と流れ',r"u=\frac{p}{\rho c}"),
  ('Echo at a fork','分岐での反射',r"\frac{p_{\rm back}}{p_{\rm in}}=\frac{1-\beta}{1+\beta},\quad\beta=\frac{A_1+A_2}{A_0}"),
  ('Womersley number','ウォマスリー数',r"\alpha=r\sqrt{\frac{\omega\rho}{\mu}}"),
  ('Swinging profile','振動する速度分布',r"u(y,t)=\mathrm{Re}\,\frac{G}{i\omega\rho}\Bigl[1-\frac{J_0(i^{3/2}\alpha y)}{J_0(i^{3/2}\alpha)}\Bigr]e^{i\omega t}")],
 r'Take a wall of modulus 0.50 MPa, 1.2 mm thick, round a vessel of 10 mm radius. The wave runs at \(\sqrt{0.5\times10^6\times0.0012/(2\times1060\times0.01)}=5.32\) m/s and covers 60 cm in 113 ms. A pulse of 40 mmHg moves the blood under its crest at \(5333/(1060\times5.32)=0.95\) m/s, but only while it passes, so a cell is carried a couple of centimeters. With daughters that add up to 70% of the parent’s area, 18% of the pulse comes back.',
 r'弾性率 0.50 MPa、厚さ 1.2 mm の壁が、半径 10 mm の血管を囲んでいるとします。波は \(\sqrt{0.5\times10^6\times0.0012/(2\times1060\times0.01)}=5.32\) m/s で走り、60 cm を 113 ms で渡ります。40 mmHg の脈は、山の下の血液を \(5333/(1060\times5.32)=0.95\) m/s で動かしますが、それは通り過ぎる間だけなので、赤血球が運ばれるのは 2 cm ほどです。枝の断面積の合計が元の 70% なら、脈の 18% が戻ってきます。',
 r'The tube is thin, uniform and linear, friction is left out of the traveling wave, and the heart end absorbs whatever returns. Real arteries taper and stiffen toward the periphery and send back many small echoes. The pulse here lasts 44 ms; a real one lasts about 300 ms and is longer than the aorta itself, so its front and its echo overlap. The oscillating profile assumes a rigid wall and one pure frequency, and the steady part of the flow is not shown.',
 r'管は薄く、一様で、線形とし、伝わる波では摩擦を省き、心臓側の端は戻ってきた波をすべて吸収するものとしています。実際の動脈は末梢へ向かって細く硬くなり、小さな反射をいくつも返します。ここでの脈は 44 ms ですが、本当の脈は約 300 ms 続き、大動脈そのものより長いので、先端と反射が重なります。振動する速度分布は、硬い壁と一つの振動数を仮定し、流れの一定の部分は示していません。',
 'Why does the pulse travel faster in a stiffer artery?','硬い動脈ほど脈が速く伝わるのはなぜですか？',
 r'The stretched wall is the spring that drives the wave and the blood is the mass it has to move. A stiffer wall pushes back harder for the same bulge, so the blood is set moving sooner and the bulge is passed on more quickly, in proportion to the square root of the stiffness.',
 r'伸びた壁は波を進めるばねで、血液はそれが動かす質量です。硬い壁は、同じふくらみに対してより強く押し返すので、血液が早く動き出し、ふくらみは硬さの平方根に比例して速く伝わります。',
 [c('view','Show','表示',0,1,1,0,[['The pulse','脈'],['The profile','速度分布']]),p('t','Time (ms)','時間（ms）',0,200,2,70),p('E',r'Stiffness of the wall \(E\) (MPa)',r'壁の硬さ \(E\)（MPa）',0.2,1.5,0.05,0.5),p('beta',r'Area of the branches over the parent \(\beta\)',r'枝と元の血管の断面積比 \(\beta\)',0.4,2,0.05,0.7),p('r','Radius for the profile (mm)','速度分布の血管半径（mm）',0.5,14,0.5,12)]),
L('bf-stenosis','3. A narrowing','3. 狭窄',
 r"""A plaque grows inside the wall of an artery and bulges into the channel. The same blood must squeeze through a smaller opening, so it speeds up, and by Bernoulli’s rule its pressure falls. If the vessel widened gently again the pressure would all come back. It does not. The blood leaves the throat as a jet, and the jet spends its energy churning the slower blood around it.

Try: Grow the plaque with the gold ball, first at rest, then in exertion, and look for the point where the flow begins to fail.

Two losses add up: friction in the throat, proportional to the flow, and mixing beyond it, proportional to its square. Both grow with the fourth power of the narrowing. A plaque that takes a third of the diameter costs almost nothing, and one that takes three quarters is a disaster.

The body hides the damage. The small vessels downstream relax to keep the flow steady, and at rest they have plenty to give. In exertion they are open already, so there is nothing left to give, and the heart muscle runs short exactly when it needs more. Comparing the pressure beyond the plaque with the pressure before it, with the bed wide open, shows how much the plaque really matters.""",
 r"""プラークは動脈の壁の中で育ち、流路の側へふくらみます。同じ量の血液が狭い開口部を通らなければならないので、速くなり、ベルヌーイの法則によって圧力が下がります。血管がゆるやかに広がれば圧力はすべて戻りますが、実際には戻りません。血液は噴流となって出ていき、周りの遅い血液をかき混ぜることにエネルギーを使ってしまいます。

試す：金色の球でプラークを大きくし、まず安静時、次に運動時で、流れが足りなくなる点を探してください。

2 つの損失が足し合わされます。狭い部分での摩擦は流量に比例し、その先での混合は流量の 2 乗に比例します。どちらも狭まりの 4 乗で大きくなります。直径の 3 分の 1 を奪うプラークはほとんど影響しませんが、4 分の 3 を奪うものは重大です。

体はこの障害を隠します。下流の細い血管がゆるんで流量を保ち、安静時にはその余裕がたっぷりあります。運動時にはすでに開いているので、もう広がる余地がなく、心筋は最も必要なときに血液が足りなくなります。下流を十分に広げた状態で、プラークの先と手前の圧力を比べると、そのプラークが本当にどれだけ問題かがわかります。""",
 [('Speed in the throat','狭窄部の速さ',r"V_s=V_0\Bigl(\frac{D_0}{D_s}\Bigr)^2"),
  ('Pressure lost','失われる圧力',r"\begin{aligned}\Delta P={}&\frac{K_v\mu V_0}{D_0}\\&{}+\frac{K_t}{2}\rho V_0^2\Bigl(\frac{A_0}{A_s}-1\Bigr)^2\end{aligned}"),
  ('Coefficients','係数',r"K_v=32\,\frac{L_a}{D_0}\Bigl(\frac{A_0}{A_s}\Bigr)^2,\quad K_t=1.52"),
  ('Effective length','実効長さ',r"L_a=0.83\,L_s+1.64\,D_s"),
  ('What the bed receives','下流が受け取る流量',r"Q=\frac{P_a-\Delta P-P_v}{R_{\rm bed}}")],
 r'A plaque 10 mm long takes 55% of the diameter of a 3 mm artery, which is 80% of its area. At rest, 50 mL/min costs 3.1 mmHg in friction and 1.3 in mixing, 4.4 in all, and the pressure beyond is 95% of the aortic. In exertion the bed opens fully; the flow reaches only 140 of the 180 mL/min wanted, blood passes the throat at 1.63 m/s, and the loss is 18.9 mmHg. The pressure ratio falls to 0.79.', r'長さ 10 mm のプラークが、直径 3 mm の動脈の直径の 55%、断面積では 80% を奪っています。安静時の 50 mL/min では、摩擦で 3.1、混合で 1.3、合わせて 4.4 mmHg を失い、先の圧力は大動脈圧の 95% です。運動時には血管床が広がりきりますが、流量は求められる 180 mL/min のうち 140 にとどまり、血液は狭窄部を 1.63 m/s で通り、損失は 18.9 mmHg です。圧力の比は 0.79 に下がります。',
 r'The pressure loss is Young and Tsai’s formula for steady flow, fitted to experiments on models with 50 to 90% of the area blocked; the friction of the healthy vessel has been taken off, and the pulse is ignored. The coronary bed is an idealization: it wants 50 mL/min at rest and 180 in exertion, holds that flow until it is fully open, and has no detours through other arteries. In life the heart squeezes its own vessels and most of the flow comes in diastole. A plaque can also be dangerous without narrowing much, because a thin cap can tear.',
 r'圧力の損失は、断面積の 50 から 90% をふさいだ模型の実験に合わせた、定常流に対するヤングとツァイの式です。健康な血管の摩擦は差し引き、拍動は無視しています。冠血管床は理想化しています。安静時は 50、運動時は 180 mL/min を求め、広がりきるまでその流量を保ち、ほかの動脈からの回り道はないとしています。実際には、心臓が自分の血管を締めつけるので、流れの大部分は拡張期に起こります。また、あまり狭めていないプラークでも、薄い被膜が破れて危険になることがあります。',
 'Why can a plaque that blocks half of the diameter go unnoticed at rest?','直径の半分をふさぐプラークが、安静時に気づかれないことがあるのはなぜですか？',
 r'The plaque adds a small resistance in series with the much larger one of the small vessels. They relax by just enough to make up for it, so the flow stays normal. The price is a reserve partly spent, and it shows only when exertion calls for all of it.',
 r'プラークは、ずっと大きい細い血管の抵抗に、小さな抵抗を直列に加えます。細い血管がちょうどその分だけゆるむので、流量は正常に保たれます。その代わりに余力の一部を使っていて、それは運動ですべてが必要になったときに初めて現れます。',
 [c('state','Demand','需要',0,1,1,0,[['At rest','安静時'],['Exertion','運動時']]),p('s','Narrowing (% of the diameter)','狭窄（直径の %）',0,90,1,55),p('len','Length of the plaque (mm)','プラークの長さ（mm）',4,16,1,10)])])
