# Addition by hand: heart-lung machines (exec'd by build.py). All three labs are 3D.
add_expansion('heart-lung-machines','Heart-lung machines: standing in for a stopped heart','人工心肺：止まった心臓の代わりに',r"""To repair a valve or sew a graft onto a coronary artery, a surgeon wants a heart that is still and empty. For as long as that lasts, something else has to do the work of the heart and of the lungs: collect the dark blood returning from the body, load it with oxygen, wash out carbon dioxide, and push it back into the aorta at four or five liters a minute.

The machine that does this is a loop of clear tubing with a few simple devices on it, and each is a piece of physics that can be worked out on paper. Gravity drains the veins. A roller squeezes a tube. Oxygen diffuses through the walls of thousands of hollow fibers. Water on the far side of a thin metal sheet sets the temperature of the whole patient.

These experiments run the circuit, look inside the oxygenator down to a single fiber, and cool a body on purpose and warm it again. They explain mechanisms; they are not a guide to treatment.""",r"""弁を修復したり、冠動脈にバイパスを縫い付けたりするとき、外科医は、止まっていて中が空の心臓を必要とします。その間は、何か別のものが心臓と肺の仕事をしなければなりません。体から戻ってくる暗い血液を集め、酸素を積み込み、二酸化炭素を洗い流し、毎分 4 から 5 リットルで大動脈へ押し戻す仕事です。

それをする装置は、いくつかの単純な器具をつないだ透明な管の輪で、どの器具も紙の上で計算できる物理です。重力が静脈から血液を落とします。ローラーが管を押しつぶして送ります。酸素は何千本もの中空の繊維の壁を通って拡散します。薄い金属板の向こう側を流れる水が、患者の全身の温度を決めます。

ここでの実験では、回路を動かし、人工肺の中を繊維 1 本の大きさまで見て、体をわざと冷やし、再び温めます。しくみを説明するためのもので、治療の手引きではありません。""",'engineering','Viscous flow in a tube, diffusion, heat transfer through a wall, conservation of volume','管の中の粘性流れ、拡散、壁を通る熱伝達、体積の保存','M. Sarkar and V. Prabhu · Basics of cardiopulmonary bypass, Indian Journal of Anaesthesia 61 (2017) 760–767 (open access)','https://pmc.ncbi.nlm.nih.gov/articles/PMC5613602/',[
L('hl-circuit','1. The loop outside the body','1. 体の外の回路',
 r"""During bypass the heart is clamped off and the blood takes a detour. A wide cannula in the right atrium lets venous blood fall into a reservoir. A pump sends it on through a heat exchanger and an oxygenator, then a filter that stops particles and bubbles, and a slim cannula delivers it to the aorta just beyond the clamp.

Try: Lower the table by dragging the gold ball and watch the reservoir, then raise the pump speed until it runs dry.

The roller pump is a rotating arm that squashes a loop of tubing against a horseshoe-shaped wall. Each turn pushes on a fixed volume, so the flow is that volume times the speed, whatever the pressure ahead. It will push just as faithfully against a kinked line, or push air. That is why the pressure and the level in the reservoir are watched without a break.

Nothing sucks on the veins. Blood leaves the patient because the reservoir stands lower, and the column of blood in the line weighs on its lower end. Raise the pump speed beyond what this siphon delivers and the difference comes out of the reservoir, while the missing volume waits in the patient’s veins.""",
 r"""体外循環の間、心臓は鉗子で切り離され、血液は回り道をします。右心房に入れた太いカニューレから、静脈血が貯血槽へ落ちます。ポンプがそれを熱交換器と人工肺へ送り、次に粒子と気泡を止めるフィルターを通し、細いカニューレが鉗子のすぐ先の大動脈へ届けます。

試す：金色の球をドラッグして手術台を下げ、貯血槽を見てください。次に、貯血槽が空になるまでポンプの回転を上げてください。

ローラーポンプは、馬蹄形の壁に沿わせた管を、回転する腕で押しつぶすものです。1 回転ごとに決まった体積を送るので、流量は、先の圧力がどうであれ、その体積に回転数を掛けたものになります。折れ曲がった管に向かっても、空気でも、同じように忠実に押し続けます。だから、圧力と貯血槽の液面は、絶えず見張られています。

静脈を吸い出すものはありません。血液が患者から出ていくのは、貯血槽が低いところにあり、管の中の血液の柱の重さが下の端にかかるからです。この落差で送れる量を超えてポンプを速く回すと、差の分は貯血槽から出ていき、足りない血液は患者の静脈にとどまります。""",
 [('Roller pump','ローラーポンプ',r"Q=V_{\rm turn}\,n"),
  ('Siphon and venous line','落差と脱血回路',r"P_{\rm RA}+\rho gh=\Delta P_{\rm tube}+\Delta P_{\rm cannula}"),
  ('Loss in the cannula','カニューレでの損失',r"\Delta P=K\,\tfrac12\rho v^2,\quad v=\frac{4Q}{\pi d^2}"),
  ('Volume is shared','体積の分け合い',r"V_{\rm res}+C_v\,P_{\rm RA}=\text{const}"),
  ('Aortic pressure','大動脈圧',r"P_{\rm Ao}=P_{\rm RA}+QR_s")],
 r'The pump holds half-inch tubing in a six-inch raceway. Its geometry gives \(V_{\rm turn}=45.8\) mL, so 100 turns a minute send 4.58 L/min, or 2.41 L/min for each square meter of a patient with 1.9 m² of body surface. A table 25 cm above the blood level supplies \(\rho gh=19.4\) mmHg of siphon. Through a 22 French cannula of 6.23 mm bore the blood leaves at 2.50 m/s and loses 47 mmHg; an 18 French one would cost 123 mmHg at the same flow. The line pressure after the oxygenator is 163 mmHg for an aortic pressure of 68.',
 r'このポンプは、6 インチの馬蹄形の溝に 1/2 インチの管を収めています。形から計算すると \(V_{\rm turn}=45.8\) mL なので、毎分 100 回転で 4.58 L/min、体表面積 1.9 m² の患者では 1 m² あたり 2.41 L/min を送ります。血液面より 25 cm 高い手術台は、\(\rho gh=19.4\) mmHg の落差を与えます。内径 6.23 mm の 22 フレンチのカニューレを通ると、血液は 2.50 m/s で出て 47 mmHg を失います。18 フレンチなら、同じ流量で 123 mmHg かかります。大動脈圧が 68 mmHg のとき、人工肺の後の回路内圧は 163 mmHg です。',
 r'The pressures are those of a simple model. The oxygenator drop (25 mmHg for each L/min) follows a published specification, 125 mmHg at 5 L/min; the cannula loss factor \(K=1.9\), the filter, the venous cannula, the venous compliance of 100 mL/mmHg and the vascular resistance are round assumed values. Real veins collapse round the cannula before the pressure falls below zero, and in practice the venous line is partly clamped rather than left wide open. Blood is given one viscosity, 2.5 mPa s, although it depends on temperature and hematocrit.',
 r'圧力は単純なモデルによるものです。人工肺の圧損失（1 L/min あたり 25 mmHg）は、5 L/min で 125 mmHg という公表された仕様に合わせています。カニューレの損失係数 \(K=1.9\)、フィルター、脱血カニューレ、100 mL/mmHg の静脈コンプライアンス、血管抵抗は、切りのよい仮定の値です。実際の静脈は、圧力がゼロを下回る前にカニューレの周りでつぶれます。また実際には、脱血回路は全開にせず、一部を挟んで調節します。血液の粘度は 2.5 mPa s の一つの値としましたが、本当は温度とヘマトクリットによって変わります。',
 'Why does lowering the operating table make the reservoir level fall, even though the pump speed has not changed?','ポンプの回転数を変えていないのに、手術台を下げると貯血槽の液面が下がるのはなぜですか？',
 r'The siphon now has less height to work with, so the venous line can carry the same flow only if the pressure in the right atrium rises. That pressure rises when blood collects in the veins, and the blood that collects there is missing from the reservoir.',
 r'落差が小さくなるので、脱血回路が同じ流量を運ぶには、右心房の圧力が上がらなければなりません。その圧力は、血液が静脈にたまることで上がり、そこにたまった血液の分だけ貯血槽が減るからです。',
 [p('rpm','Pump speed (turns per minute)','ポンプの回転数（毎分）',40,150,5,100),p('h','Height of the heart above the blood in the reservoir (cm)','貯血槽の血液面から心臓までの高さ（cm）',10,40,1,25),c('can','Aortic cannula','送血カニューレ',0,3,1,2,[['18 Fr','18 Fr'],['20 Fr','20 Fr'],['22 Fr','22 Fr'],['24 Fr','24 Fr']])]),
L('hl-oxygenator','2. Two square meters of lung in a can','2. 缶に入った 2 平方メートルの肺',
 r"""A human lung spreads its blood over the area of a room, in films one red cell thick. An oxygenator has to manage with less than two square meters, and gets there by packing: tens of thousands of hollow fibers, each about as thick as a few hairs, with oxygen inside and blood pushing between them.

Try: Switch to one fiber, then lower the gas or raise the flow until dark blood slips through.

Oxygen crosses the porous wall easily. The slow part is the blood itself. Plasma carries hardly any oxygen, and the hemoglobin just outside the wall seizes whatever arrives until it is full. So the oxygen does not spread evenly; it advances as a front, bright blood behind it and dark blood ahead, and each step out needs a longer supply line through the blood already filled.

That makes the sum simple. The front needs a certain time to close the gap between fibers, and the blood spends a certain time in the bundle. If the second is longer, the blood comes out full. Once it is full, more oxygen pressure adds almost nothing to what the blood carries.""",
 r"""人の肺は、血液を部屋ほどの面積に、赤血球 1 個分の厚さの膜にして広げます。人工肺は 2 平方メートル足らずでやりくりしなければならず、そのために詰め込みます。髪の毛数本分の太さの中空の繊維を何万本も並べ、中に酸素を通し、その間に血液を押し通します。

試す：繊維 1 本の表示に切り替え、暗い血液がすり抜けるまで、ガスの酸素を減らすか流量を上げてください。

酸素は多孔質の壁を簡単に通ります。時間がかかるのは血液の中です。血漿は酸素をほとんど運べず、壁のすぐ外のヘモグロビンが、満たされるまで届いた酸素をすべて捕まえます。そのため酸素は均一には広がらず、前線となって進みます。後ろは明るい血液、前は暗い血液で、一歩外へ進むたびに、すでに満たされた血液を通る補給路が長くなります。

おかげで計算は簡単になります。前線が繊維の間を埋めるのに必要な時間と、血液が束の中にいる時間を比べればよいのです。後者が長ければ、血液は満たされて出てきます。いったん満たされると、酸素分圧を上げても、血液が運ぶ量はほとんど増えません。""",
 [('Oxygen in blood','血液中の酸素',r"C=1.34\,\mathrm{Hb}\,S+\alpha P"),
  ('Speed of the front','前線の速さ',r"\frac{\Delta C\,R}{D\alpha}\frac{dR}{dt}=\frac{P_{\rm gas}-P_f}{\ln(R/a)}"),
  ('Time to reach radius R','半径 R に達する時間',r"t=\frac{\Delta C}{D\alpha(P_{\rm gas}-P_f)}\Bigl[\frac{R^2}{2}\ln\frac Ra-\frac{R^2-a^2}{4}\Bigr]"),
  ('Time in the bundle','束の中にいる時間',r"t_{\rm res}=\frac{A\,\varepsilon d}{4(1-\varepsilon)\,Q}"),
  ('Oxygen uptake','酸素の取り込み',r"\dot V_{\mathrm{O}_2}=Q\,(C_{\rm out}-C_{\rm in})")],
 r'Take 1.8 m² of fibers 300 μm thick, with 45% of the bundle left for blood. Laid end to end they reach 1.91 km, and they hold 110 mL of blood. At 4.5 L/min each drop spends 1.47 s inside. With gas of 80% oxygen and 10 g/dL of hemoglobin arriving 65% saturated, the fronts would need 1.70 s to meet, so 92% of the blood is filled directly; mixing at the outlet leaves it 99.6% saturated at 187 mmHg. The uptake is 230 mL of oxygen a minute, close to what a resting adult uses.',
 r'太さ 300 μm の繊維 1.8 m² で、束の 45% を血液が占めるとします。つなげると 1.91 km になり、110 mL の血液が入ります。4.5 L/min では、血液は中に 1.47 秒います。酸素 80% のガスで、10 g/dL のヘモグロビンが飽和度 65% で入ってくると、前線が出会うには 1.70 秒かかるので、血液の 92% が直接満たされ、出口で混ざると飽和度 99.6%、187 mmHg になります。取り込みは毎分 230 mL で、安静時の成人の消費に近い値です。',
 r'The front is an idealization: hemoglobin is treated as taking its oxygen at one pressure, 100 mmHg, and the irregular gaps between fibers as round sleeves of equal volume. Blood threading a real bundle is stirred, which speeds diffusion; the model multiplies it by 1.8, the one number fitted to a published test. The dissociation curve is Severinghaus’s for 37 °C and pH 7.4. Carbon dioxide, which leaves by the same fibers and is controlled by the gas flow, is not modeled.',
 r'前線は理想化です。ヘモグロビンは一つの圧力 100 mmHg で酸素を受け取るとし、繊維の間の不規則なすき間は、同じ体積の丸いさやとして扱っています。実際の束を縫って進む血液はかき混ぜられ、拡散が速くなります。モデルでは 1.8 倍していますが、これは公表された試験に合わせた、ただ一つの数です。解離曲線は 37 °C、pH 7.4 のセブリングハウスの式です。同じ繊維から出ていき、ガスの流量で調節される二酸化炭素は、モデルに入れていません。',
 'Blood leaves an oxygenator 99% saturated at 100 mmHg. Why does raising its oxygen pressure to 400 mmHg add so little oxygen?','人工肺を出る血液は 100 mmHg で飽和度 99% です。酸素分圧を 400 mmHg に上げても、酸素がほとんど増えないのはなぜですか？',
 r'Almost all the oxygen in blood is bound to hemoglobin, and that is already full. The rest is dissolved, only 0.003 mL in each 100 mL of blood for each mmHg, so 300 mmHg more adds about 0.9 mL to the 20 mL or so already carried by blood of normal hemoglobin.',
 r'血液中の酸素のほとんどはヘモグロビンに結合していて、それはすでに満たされています。残りは溶けている分だけで、血液 100 mL、1 mmHg あたり 0.003 mL にすぎません。300 mmHg 上げても、正常なヘモグロビン量の血液がすでに運んでいる約 20 mL に、約 0.9 mL が加わるだけです。',
 [c('view','Show','表示',0,1,1,0,[['The whole device','全体'],['Between the fibers','繊維の間']]),p('Q',r'Blood flow \(Q\) (L/min)',r'血流量 \(Q\)（L/min）',1,7,0.1,4.5),p('f','Oxygen fraction of the gas','ガスの酸素の割合',0.21,1,0.01,0.8),p('hb','Hemoglobin (g/dL)','ヘモグロビン（g/dL）',6,15,0.5,10)]),
L('hl-heat-exchanger','3. Cooling a person on purpose','3. わざと体を冷やす',
 r"""Chemistry slows in the cold. Cool a body by ten degrees and it needs about half the oxygen, which buys safety while the circulation is artificial. Since all of the blood already passes through the machine, cooling the patient is a matter of running water past the blood on the other side of a thin sheet of metal.

Try: Cool with colder water and watch the step in the oxygenator reach its limit. Then choose rewarming, set the water to 39 °C and drag the time.

The sheet is folded to pack a large area into a small can, and the water runs against the blood. That way the coldest blood meets the coldest water, and a difference in temperature survives along the whole length. The exchanger is judged by its effectiveness, the fraction of the greatest possible change it achieves; published figures for these devices run from 0.4 to 0.7.

The body does not follow at once, or evenly. The heart, brain and other organs take most of the flow and track the blood within minutes. Muscle and skin get little and trail behind. Stop when the core reads right and the limbs will pull it back again, which surgeons call afterdrop.""",
 r"""化学反応は冷えると遅くなります。体を 10 度冷やすと、必要な酸素はおよそ半分になり、人工的な循環の間の安全の余裕が生まれます。血液はすべて装置を通っているので、患者を冷やすには、薄い金属板をはさんで血液の反対側に水を流せばよいのです。

試す：より冷たい水で冷やし、人工肺での温度差が上限に達するのを見てください。次に復温を選び、水を 39 °C にして、時間をドラッグしてください。

板は、小さな缶に大きな面積を収めるために折りたたまれ、水は血液と逆向きに流れます。こうすると、最も冷えた血液が最も冷たい水と出会い、温度の差が端から端まで保たれます。熱交換器の良さは有効度、つまり可能な最大の変化のうち実現できる割合で表します。この種の装置の公表値は 0.4 から 0.7 です。

体はすぐには、また一様には従いません。心臓、脳などの臓器は流れの大部分を受け、数分で血液に追いつきます。筋肉と皮膚に届く流れは少なく、遅れてついてきます。深部の温度が目標に達したところで止めると、手足がそれを引き戻します。これをアフタードロップと呼びます。""",
 [('Effectiveness','有効度',r"\varepsilon=\frac{T_{b,\rm out}-T_{b,\rm in}}{T_{w,\rm in}-T_{b,\rm in}}"),
  ('Counterflow','向流',r"\begin{aligned}\varepsilon&=\frac{1-e^{-N(1-r)}}{1-r\,e^{-N(1-r)}}\\N&=\frac{UA}{Q_b\rho c_b},\quad r=\frac{Q_b\rho c_b}{Q_w\rho c_w}\end{aligned}"),
  ('Heat carried','運ばれる熱',r"\dot q=Q_b\rho c_b\,(T_{b,\rm out}-T_{b,\rm in})"),
  ('The core','深部',r"\begin{aligned}m_cc\,\dot T_c={}&(1-f)Q_b\rho c_b(T_a-T_c)\\&{}+\dot M_{37}\,0.93^{\,37-T_c}\end{aligned}"),
  ('Muscle and limbs','筋肉と手足',r"m_pc\,\dot T_p=fQ_b\rho c_b(T_a-T_p)")],
 r'Blood at 37 °C and 4.5 L/min meets water at 20 °C. The exchanger has \(N=1.02\) and \(r=0.36\), so \(\varepsilon=0.59\): the blood leaves at \(37-0.59\times17=27.0\) °C, right at the ten-degree limit, and gives up 3.0 kW, as much as an electric kettle draws. Ten minutes later the core of a 75 kg patient is at 29.9 °C and the limbs are still at 34.4 °C. At 20 minutes they stand at 25.9 and 31.9 °C.',
 r'37 °C、4.5 L/min の血液が 20 °C の水と出会います。熱交換器は \(N=1.02\)、\(r=0.36\) なので \(\varepsilon=0.59\) で、血液は \(37-0.59\times17=27.0\) °C で出ていきます。ちょうど 10 度の上限です。手放す熱は 3.0 kW で、電気ケトル 1 台分に当たります。10 分後、75 kg の患者の深部は 29.9 °C、手足はまだ 34.4 °C です。20 分後には 25.9 °C と 31.9 °C になります。',
 r'The patient is two compartments, 60% of the mass as a core that receives 85% of the flow, which is schematic; the split was chosen, not measured. The exchanger’s \(UA\) is set to give an effectiveness of 0.55 at 5 L/min with 12 L/min of water. Heat exchanged with the room, the open chest and cold fluids is left out. Published guidelines limit the step between venous and arterial blood to 10 °C and the arterial blood to below 37 °C, and advise smaller steps and slower rates near normal temperature.',
 r'患者は 2 つの区画で表し、質量の 60% を流れの 85% を受ける深部としました。これは模式的なもので、分け方は測定ではなく選んだ値です。熱交換器の \(UA\) は、水 12 L/min、血液 5 L/min で有効度 0.55 になるように決めています。部屋、開いた胸、冷たい輸液との熱のやり取りは省いています。公表された指針では、静脈血と動脈血の温度差を 10 °C まで、動脈血を 37 °C 未満に抑え、平熱に近づいたらより小さな差とより遅い速さを勧めています。',
 'Why does the water run in the opposite direction to the blood?','水を血液と逆向きに流すのはなぜですか？',
 r'Side by side in the same direction, the two streams would approach a common temperature and stop exchanging heat. Run in opposite directions, the blood leaving the exchanger meets the freshest water, so it can end up colder than the water that is leaving, and more heat crosses the same area.',
 r'同じ向きに並べて流すと、2 つの流れは共通の温度に近づき、熱のやり取りが止まります。逆向きに流すと、出ていく血液が入ってきたばかりの水と出会うので、出ていく水より冷たくなることもでき、同じ面積でより多くの熱が移ります。',
 [c('start','Phase','段階',0,1,1,0,[['Cooling from 37 °C','37 °C からの冷却'],['Rewarming from 28 °C','28 °C からの復温']]),p('Tw','Water temperature (°C)','水の温度（°C）',15,41,0.5,20),p('Q',r'Blood flow \(Q\) (L/min)',r'血流量 \(Q\)（L/min）',2,6,0.1,4.5),p('t','Time (min)','時間（分）',0,60,1,10)])])
