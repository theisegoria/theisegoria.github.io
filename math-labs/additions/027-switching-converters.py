# Addition by hand: switching power converters (exec'd by build.py after batch-six.py).
extra_sources['buck-converter']=('Texas Instruments · Basic calculation of a buck converter’s power stage, application report SLVA477B','https://www.ti.com/lit/an/slva477b/slva477b.pdf')
add_expansion('switching-converters','Switching power converters: chopping to convert','スイッチング電源：刻んで変換する','Every phone charger, laptop brick and processor voltage regulator changes one DC voltage into another without wasting the difference as heat. It does so by switching hundreds of thousands of times a second and letting an inductor and a capacitor average the chopped waveform. Volt-second balance on the inductor gives the conversion ratio in one line; the inductor’s own resistance puts a ceiling on how far a boost converter can step up; and at light load the current runs dry each cycle, which changes the rules.','携帯電話の充電器も、ノートパソコンの電源アダプタも、プロセッサの電圧レギュレータも、ある直流電圧を別の直流電圧に変え、その差を熱として捨てることはしません。毎秒数十万回スイッチを切り替え、刻まれた波形をインダクタとコンデンサに平均させるのです。インダクタのボルト秒の釣り合いから変換比が一行で求まり、インダクタ自身の抵抗が昇圧変換器で上げられる限界を決め、軽負荷では電流が毎周期尽きて規則が変わります。','engineering','Circuits with inductors and capacitors, and time averages','インダクタとコンデンサを含む回路、時間平均','Robert W. Erickson and Dragan Maksimović · Fundamentals of Power Electronics, 3rd ed. (Springer, 2020)','https://doi.org/10.1007/978-3-030-43881-4',[
L('buck-converter','1. The buck converter','1. 降圧変換器',
 r"""A switch connects the input to an inductor for a fraction D of each period and disconnects it for the rest, while a diode, or a second switch, gives the inductor’s current a path to keep flowing. The switch node therefore sees a square wave between V_in and zero, whose average is D·V_in, and the inductor and capacitor form a low-pass filter that passes that average and blocks the switching.

Try: Watch the current path change with the switch, drag the end of the on time to change D, and make the load light enough for the current to run dry.

The inductor current is the clue: it ramps up at (V_in − V)/L while the switch is on and down at V/L while it is off, and in steady state it must end each period where it began.""",
 r"""スイッチは各周期の割合 D の間だけ入力をインダクタにつなぎ、残りの間は切り離します。その間、ダイオードまたは第二のスイッチが、インダクタの電流が流れ続ける道をつくります。そのためスイッチ節点には V_in と 0 の間の方形波が現れ、その平均は D·V_in です。インダクタとコンデンサはこの平均を通し、スイッチングを遮る低域通過フィルタになります。

試す：スイッチとともに電流の経路が変わる様子を見て、オン時間の終わりをドラッグして D を変え、電流が尽きるほど負荷を軽くしてみてください。

手がかりはインダクタ電流です。スイッチがオンの間は (V_in − V)/L で増え、オフの間は V/L で減り、定常状態では各周期の終わりに始めの値へ戻らねばなりません。""",
 [('Volt-second balance','ボルト秒の釣り合い',r"\begin{aligned}&\frac{(V_{in}-V)\,DT_s}{L}=\frac{V(1-D)T_s}{L}\\&\quad\Rightarrow\ V=D\,V_{in}\end{aligned}"),
  ('Current ripple','電流リップル',r"\Delta I_L=\frac{(V_{in}-V)D}{Lf_s}"),
  ('Voltage ripple','電圧リップル',r"\Delta V\approx\frac{\Delta I_L}{8f_sC}")],
 r'Step 12 V down to 5 V at 200 kHz with \(D=0.42\): the output is \(0.42\times12=5.04\) V. With \(L=10\) µH the current ripple is \((12-5.04)\times0.42/(10\,\mu\mathrm H\times200\,\mathrm{kHz})=1.46\) A, so into a 2 Ω load the current swings between 1.79 and 3.25 A about its average of 2.52 A. A 47 µF capacitor holds the output ripple to \(1.46/(8\times200\,\mathrm{kHz}\times47\,\mu\mathrm F)=19.4\) mV. The current stays continuous as long as the load draws more than half the ripple, 0.73 A, that is for any load below 6.9 Ω.',
 r'200 kHz、\(D=0.42\) で 12 V を 5 V に下げます。出力は \(0.42\times12=5.04\) V です。\(L=10\) µH なら電流リプルは \((12-5.04)\times0.42/(10\,\mu\mathrm H\times200\,\mathrm{kHz})=1.46\) A で、2 Ω の負荷では電流は平均 2.52 A のまわりを 1.79 A から 3.25 A まで振れます。47 µF のコンデンサが出力リプルを \(1.46/(8\times200\,\mathrm{kHz}\times47\,\mu\mathrm F)=19.4\) mV に抑えます。負荷がリプルの半分 0.73 A より多く引く限り、つまり負荷が 6.9 Ω より小さい限り、電流は連続です。',
 r'The switches and diode are ideal here: no on-resistance, no forward drop, no switching time, so the efficiency is 100% and the steady state is exact. In a real converter the diode’s 0.4 to 0.7 V forward drop is a large loss at low output voltage, which is why modern converters use a synchronous second switch; and the duty cycle is not set by hand but by a feedback loop that measures the output and adjusts D. The ripple formula for the capacitor assumes all the current ripple flows into it and ignores its series resistance, which in practice often dominates.',
 r'ここでのスイッチとダイオードは理想的で、オン抵抗も順方向電圧降下もスイッチング時間もないので、効率は 100% で、定常状態は厳密です。実際の変換器ではダイオードの 0.4〜0.7 V の順方向電圧降下は低い出力電圧で大きな損失になるので、現代の変換器は同期型の第二のスイッチを使います。またデューティ比は手で決めるのではなく、出力を測って D を調整する帰還ループが決めます。コンデンサのリプルの式は、電流リプルがすべてコンデンサに流れると仮定し、その直列抵抗を無視していますが、実際にはそれが支配的なこともよくあります。',
 'Why must the inductor current end each period exactly where it started?','インダクタ電流は、なぜ各周期の終わりにちょうど始めの値に戻らねばならないのですか？',
 r'Because otherwise it would drift by the same amount every period and grow without limit, which is not a steady state. The change over a period is \(\frac1L\int_0^{T_s}v_L\,dt\), so the inductor’s average voltage must be zero: the volt-seconds it gains while on, \((V_{in}-V)DT_s\), must equal those it loses while off, \(V(1-D)T_s\). The same argument applied to the capacitor’s charge says its average current is zero, so the inductor’s average current equals the load current.',
 r'そうでなければ毎周期同じだけずれていき、限りなく増えてしまい、定常状態ではないからです。一周期の間の変化は \(\frac1L\int_0^{T_s}v_L\,dt\) なので、インダクタの平均電圧は 0 でなければなりません。オンの間に得るボルト秒 \((V_{in}-V)DT_s\) は、オフの間に失うボルト秒 \(V(1-D)T_s\) に等しくなければなりません。同じ議論をコンデンサの電荷に当てはめると、その平均電流は 0 なので、インダクタの平均電流は負荷電流に等しくなります。',
 [p('Vin','Input V_in, volts','入力 V_in、ボルト',5,48,1,12),p('D','Duty cycle D','デューティ比 D',0.05,0.95,0.01,0.42),p('L','Inductance L, µH','インダクタンス L、µH',2,100,1,10),p('R','Load R, ohms','負荷 R、オーム',0.5,20,0.1,2),c('sync','Freewheeling path','還流の経路',0,1,1,0,[['Diode','ダイオード'],['Synchronous switch','同期スイッチ']])]),
L('conversion-ratios','2. Buck, boost, buck-boost, and the limit on gain','2. 降圧、昇圧、昇降圧、そして利得の限界',
 r"""Rearranging the same three parts, a switch, a diode and an inductor, gives converters that step down, step up, or invert. Each ratio follows from volt-second balance: the boost’s inductor sees V_in while the switch is on and V_in − V while it is off, so V = V_in/(1 − D), which seems to promise any gain as D approaches 1.

Try: Choose a converter, set the winding resistance as a percentage of the load, and drag the operating point along the curve.

It does not, because the inductor’s winding resistance R_L carries the input current, which is the load current divided by 1 − D, so its loss grows as 1/(1 − D)². Past a certain duty cycle more switching produces less output.""",
 r"""同じ三つの部品、スイッチとダイオードとインダクタを並べ替えると、電圧を下げる、上げる、反転する変換器ができます。どの比もボルト秒の釣り合いから導かれます。昇圧のインダクタはスイッチがオンの間 V_in を、オフの間 V_in − V を受けるので V = V_in/(1 − D) で、D が 1 に近づくといくらでも利得が得られるように見えます。

試す：変換器を選び、巻線抵抗を負荷に対する割合で決め、曲線に沿って動作点をドラッグしてください。

そうはなりません。インダクタの巻線抵抗 R_L には入力電流、つまり負荷電流を 1 − D で割ったものが流れるので、その損失は 1/(1 − D)² で増えるからです。あるデューティ比を超えると、スイッチを長く入れるほど出力は下がります。""",
 [('Buck','降圧',r"M_{\rm buck}=\frac{D}{1+a}"),
  ('Boost','昇圧',r"M_{\rm boost}=\frac{1}{1-D}\cdot\frac{1}{1+a/(1-D)^2}"),
  ('Buck-boost','昇降圧',r"M_{\rm buck\text{-}boost}=-\frac{D}{1-D}\cdot\frac{1}{1+a/(1-D)^2}"),
  ('Winding resistance ratio','巻線抵抗の比',r"a=\frac{R_L}{R}")],
 r'Boost a 3.7 V lithium cell to 12 V. The ideal formula asks for \(D=1-3.7/12=0.692\), but with \(R_L/R=2\%\) that duty cycle gives only \(M=2.68\), 9.9 V, at 82.6% efficiency. Reaching \(M=12/3.7=3.24\) takes \(D=0.784\), where the efficiency has fallen to 69.9%, and no duty cycle at all gives more than \(1/(2\sqrt{0.02})=3.54\), reached at \(D=1-\sqrt{0.02}=0.859\). A designer who needs a large step-up uses a transformer or a multi-stage converter instead.',
 r'3.7 V のリチウム電池を 12 V に昇圧します。理想の式は \(D=1-3.7/12=0.692\) を求めますが、\(R_L/R=2\%\) ではこのデューティ比で得られるのは \(M=2.68\)、つまり 9.9 V だけで、効率は 82.6% です。\(M=12/3.7=3.24\) に届くには \(D=0.784\) が必要で、そこでは効率は 69.9% まで落ちています。そしてどんなデューティ比でも \(1/(2\sqrt{0.02})=3.54\) より大きくはならず、それは \(D=1-\sqrt{0.02}=0.859\) で達成されます。大きな昇圧が必要な設計者は、代わりに変圧器や多段の変換器を使います。',
 r'Only one loss is modeled, the inductor’s winding resistance, with everything else ideal; real switch on-resistance, diode drop and switching loss add similar terms and lower the curves further. All three ratios assume continuous conduction. The buck-boost’s output is negative relative to the input’s ground, and its gain curve is drawn below the axis.',
 r'モデルに入れた損失はインダクタの巻線抵抗だけで、それ以外はすべて理想的です。実際のスイッチのオン抵抗、ダイオードの電圧降下、スイッチング損失も似た項を加え、曲線をさらに下げます。三つの比はどれも電流連続モードを仮定しています。昇降圧の出力は入力のグラウンドに対して負なので、その利得の曲線は軸の下に描いています。',
 'Why does the buck converter’s efficiency not depend on the duty cycle, while the boost’s collapses near D = 1?','降圧変換器の効率はデューティ比によらないのに、昇圧の効率は D = 1 の近くで崩れるのはなぜですか？',
 r'Because of where the inductor sits. In the buck it is in series with the load, so it always carries exactly the load current \(I\) and dissipates \(I^2R_L\), a fixed fraction of the output power. In the boost it is in series with the input, and power balance forces the input current up to \(I/(1-D)\); the loss \(I^2R_L/(1-D)^2\) therefore grows without bound as \(D\to1\), while the power delivered cannot.',
 r'インダクタの位置のためです。降圧ではインダクタは負荷と直列なので、常にちょうど負荷電流 \(I\) を流し、\(I^2R_L\) を消費し、それは出力電力の一定の割合です。昇圧ではインダクタは入力と直列で、電力の釣り合いが入力電流を \(I/(1-D)\) まで押し上げます。そのため損失 \(I^2R_L/(1-D)^2\) は \(D\to1\) で限りなく増えますが、送り出せる電力はそうはなりません。',
 [c('type','Converter','変換器',0,2,1,1,[['Buck','降圧'],['Boost','昇圧'],['Buck-boost','昇降圧']]),p('D','Duty cycle D','デューティ比 D',0,0.99,0.01,0.7),p('a','Winding resistance R_L, % of R','巻線抵抗 R_L、R に対する %',0,10,0.1,2)]),
L('ccm-dcm','3. When the current runs dry','3. 電流が尽きるとき',
 r"""With a diode as the freewheeling path, the inductor current cannot reverse. If the load is light, the current falls to zero before the period ends and stays there: the diode blocks, nothing flows, and the capacitor alone feeds the load until the switch turns on again. This is discontinuous conduction.

Try: Drag the operating point across the boundary K = 1 − D.

Volt-second balance still holds, but over D and the shorter falling interval D₂ instead of 1 − D, and the output now depends on the load as well as on D. One dimensionless number decides which regime you are in, K = 2L/(R·T_s), which compares the inductor’s time constant with the switching period: the boundary is K = 1 − D. Drag the operating point across the boundary.""",
 r"""還流の経路がダイオードだと、インダクタ電流は逆向きになれません。負荷が軽いと、電流は周期が終わる前に 0 まで下がり、そのままになります。ダイオードは阻止し、何も流れず、スイッチが再びオンになるまでコンデンサだけが負荷に電流を供給します。これが電流不連続モードです。

試す：動作点をドラッグして、境界 K = 1 − D を越えてください。

ボルト秒の釣り合いはやはり成り立ちますが、それは 1 − D ではなく D とより短い下りの区間 D₂ についてであり、出力は D だけでなく負荷にも依存するようになります。どちらのモードにいるかを決めるのは、インダクタの時定数とスイッチング周期を比べる無次元数 K = 2L/(R·T_s) で、境界は K = 1 − D です。動作点をドラッグして境界を越えてください。""",
 [('Dimensionless number','無次元数',r"K=\frac{2L}{RT_s}"),
  ('Discontinuous mode','不連続モード',r"K<1-D\ \Rightarrow\ M=\frac{2}{1+\sqrt{1+4K/D^2}}"),
  ('Volt-second balance','ボルト秒の釣り合い',r"(V_{in}-V)D=V D_2"),
  ('Falling interval','下りの区間',r"D_2=\frac{D(1-M)}{M}")],
 r'Take the 12 V buck at 200 kHz with \(D=0.42\), but now \(L=2\) µH and a light 20 Ω load: \(K=2\times2\,\mu\mathrm H/(20\,\Omega\times5\,\mu\mathrm s)=0.04\), far below \(1-D=0.58\). The output is \(M=2/(1+\sqrt{1+0.16/0.1764})=0.840\), so 10.08 V instead of 5.04 V. The current peaks at \((1-M)D\,V_{in}T_s/L=2.02\) A, falls back to zero after a further \(D_2=0.08\) of the period, and then sits at zero for the remaining 50%.',
 r'200 kHz、\(D=0.42\) の 12 V 降圧変換器で、今度は \(L=2\) µH、負荷を軽い 20 Ω にします。\(K=2\times2\,\mu\mathrm H/(20\,\Omega\times5\,\mu\mathrm s)=0.04\) で、\(1-D=0.58\) よりずっと小さい値です。出力は \(M=2/(1+\sqrt{1+0.16/0.1764})=0.840\) で、5.04 V ではなく 10.08 V になります。電流は \((1-M)D\,V_{in}T_s/L=2.02\) A でピークに達し、さらに周期の \(D_2=0.08\) の後に 0 へ戻り、残りの 50% の間は 0 のままです。',
 r'The formulas assume the output ripple is small, so the output voltage is effectively constant within a period, and ideal components. A synchronous converter, whose second switch conducts in both directions, never enters this mode: its current simply goes negative at light load and \(M=D\) holds, at the cost of circulating current. Many controllers deliberately switch to discontinuous or burst operation at light load because it reduces switching losses.',
 r'これらの式は出力リプルが小さく、出力電圧が一周期の間ほぼ一定であることと、部品が理想的であることを仮定しています。第二のスイッチが両方向に導通する同期型の変換器は、このモードに入りません。軽負荷では電流が単に負になり、循環電流の代償を払って \(M=D\) が保たれます。多くの制御器は、スイッチング損失を減らせるので、軽負荷ではわざと不連続動作や間欠動作に切り替えます。',
 'Why does the output voltage rise above D·V_in when the load gets lighter?','負荷が軽くなると、なぜ出力電圧は D·V_in より上がるのですか？',
 r'In discontinuous conduction the inductor delivers a fixed packet of energy each period, set by the on-time and the input-to-output voltage, rather than a steady current. A lighter load draws less, so the capacitor charges until the falling interval \(D_2\) has shrunk enough that the volt-seconds balance again: \((V_{in}-V)D=VD_2\) with a small \(D_2\) means \(V\) close to \(V_{in}\). That is why a converter left in this mode needs feedback to regulate its output.',
 r'電流不連続モードでは、インダクタは一定の電流ではなく、オン時間と入出力の電圧で決まる一定のエネルギーの包みを毎周期送り出します。負荷が軽いと引き出される量が少ないので、コンデンサは下りの区間 \(D_2\) がボルト秒が再び釣り合うほど短くなるまで充電されます。\(D_2\) が小さいときの \((V_{in}-V)D=VD_2\) は、\(V\) が \(V_{in}\) に近いことを意味します。だからこのモードで動かす変換器は、出力を安定させるために帰還を必要とします。',
 [p('D','Duty cycle D','デューティ比 D',0.05,0.95,0.01,0.4),p('lk','log₁₀ K','log₁₀ K',-2,0.5,0.01,-0.6)])])
