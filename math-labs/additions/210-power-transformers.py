# Addition by hand: power transformers and the three-phase grid (exec'd by build.py). Lab 1 is 3D.
add_expansion('power-transformers','Transformers and the three-phase grid','変圧器と三相送電網',
 r"""A transformer changes the voltage of an alternating current with no moving parts. Two coils share one iron core; the alternating flux in the core induces the same voltage in every turn it passes through, so the ratio of the turns is the ratio of the voltages, and because power in equals power out, the currents go the other way.

That simple fact shapes the whole electricity grid. The power lost in a wire goes as the square of the current, so electricity is generated at tens of kilovolts, raised to hundreds for the long journey, and brought down in stages to the 230 V at a wall socket.

The grid is three-phase, and that makes the transformer cheaper still: three windings on three limbs of one core carry fluxes a third of a cycle apart, which add to zero, so no return path is needed. These experiments operate a three-limb distribution transformer, send power down a long line at different voltages, and look inside the core steel at the current that magnetizes it and the losses that warm it.""",
 r"""変圧器は、動く部品なしに交流の電圧を変えます。2 つのコイルが 1 つの鉄心を共有し、鉄心の中の交番磁束が、それが通り抜けるどの巻線の 1 回にも同じ電圧を誘導します。したがって巻数の比が電圧の比になり、入る電力と出る電力が等しいので、電流は逆の比になります。

この単純な事実が送電網全体の形を決めています。電線で失われる電力は電流の 2 乗に比例するので、電気は数十キロボルトで発電され、長い旅のために数百キロボルトに上げられ、段階的に下げられて、コンセントの 230 V になります。

送電網は三相で、そのおかげで変圧器はさらに安くなります。1 つの鉄心の 3 本の脚にある 3 つの巻線が、互いに 3 分の 1 周期ずれた磁束を通し、それらの和は 0 になるので、帰り道が要らないのです。ここでの実験では、3 脚の配電用変圧器を動かし、さまざまな電圧で長い送電線に電力を流し、鉄心の鋼の中で、それを磁化する電流と、それを温める損失を見ます。""",
 'engineering','Faraday’s law of induction, alternating current and phasors, resistance and power, magnetic fields in iron','ファラデーの電磁誘導の法則、交流とフェーザー、抵抗と電力、鉄の中の磁場',
 'MIT OpenCourseWare · 6.061 Introduction to Electric Power Systems (J. L. Kirtley)','https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/',[
L('pt-three-limb','1. A three-phase transformer, three limbs and one core','1. 三相変圧器：3 本の脚と 1 つの鉄心',
 r"""This is a 1 MVA distribution transformer of the kind that stands on a pole or a pad at the end of a street, lifted out of its tank: a core of thin grain-oriented steel laminations stacked into three vertical limbs joined by two yokes, and on each limb a low-voltage winding of copper foil inside a high-voltage winding of many disc coils. Each limb carries one phase.

Try: Turn the phase wheel, by dragging the gold point in either view, and change the tap.

The supply forces a sinusoidal voltage across each high-voltage winding, and Faraday’s law turns that into a flux \(\Phi_k(t)=\Phi_m\cos(\omega t-120^\circ k)\) through its limb, with \(V_{\rm rms}=4.44fN\Phi_m\). The three fluxes are a third of a cycle apart, so at every instant they add to zero: whatever flux rises up one limb returns down the other two through the yokes, and no fourth limb is needed.

Every turn on a limb sees the same flux, so the voltage per turn is the same for both windings and the voltages stand in the ratio of the turns. Under load, the secondary current sets up ampere-turns that the primary must cancel, \(N_1I_1=N_2I_2\), which is how power crosses an air gap with no wire.""",
 r"""これは、通りの端の電柱や台座の上に立っているような 1 MVA の配電用変圧器を、タンクから持ち上げたものです。薄い方向性電磁鋼板を積み重ねた鉄心が、2 本の継鉄でつながった 3 本の縦の脚をなし、各脚には銅箔の低圧巻線があり、その外側を多数の円板コイルからなる高圧巻線が囲んでいます。各脚が 1 つの相を受け持ちます。

試す：どちらかの図の金色の点をドラッグして位相の輪を回し、タップを変えてください。

電源は各高圧巻線に正弦波の電圧をかけ、ファラデーの法則がそれを脚の中の磁束 \(\Phi_k(t)=\Phi_m\cos(\omega t-120^\circ k)\) に変えます。\(V_{\rm rms}=4.44fN\Phi_m\) です。3 つの磁束は互いに 3 分の 1 周期ずれているので、どの瞬間にも和は 0 です。ある脚を上る磁束は、継鉄を通って残り 2 本の脚を下って戻るので、4 本目の脚は要りません。

1 本の脚のどの巻線も同じ磁束を受けるので、1 回あたりの電圧は両方の巻線で同じで、電圧は巻数の比になります。負荷をつなぐと、2 次電流がアンペア回数を生み、1 次側がそれを打ち消さなければならず、\(N_1I_1=N_2I_2\) となります。こうして電力は、電線なしにすき間を越えて伝わります。""",
 [('Flux in each limb','各脚の磁束',r"\Phi_k(t)=\Phi_m\cos\bigl(\omega t-\tfrac{2\pi k}{3}\bigr)"),
  ('Sum of the fluxes','磁束の和',r"\sum_{k=0}^{2}\Phi_k(t)=0"),
  ('Voltage of a winding','巻線の電圧',r"V_{\rm rms}=4.44\,fN\Phi_m"),
  ('Turns ratio','巻数比',r"\frac{V_1}{V_2}=\frac{N_1}{N_2}"),
  ('Ampere-turns','アンペア回数',r"N_1I_1=N_2I_2"),
  ('Rated power','定格容量',r"S=\sqrt3\,V_LI_L")],
 r'The high-voltage side is connected in delta, so each of its windings, 780 turns, carries the full 11 kV: \(11000/780=14.10\) V per turn, which needs \(\Phi_m=14.10\sqrt2/(2\pi\cdot50)=0.0635\) Wb, a peak flux density of \(0.0635/0.040=1.59\) T in a limb of 0.040 m\(^2\). At \(\omega t=30^\circ\) the three limbs carry \(0.0550\), \(0\) and \(-0.0550\) Wb. The 17-turn star-connected low-voltage windings then give \(17\times14.10=239.7\) V per phase and \(\sqrt3\times239.7=415.2\) V between lines. At full load the high-voltage lines carry \(10^6/(\sqrt3\times11000)=52.5\) A, each delta winding \(30.3\) A, and each low-voltage winding \(30.3\times780/17=1390\) A: \(23\,636\) ampere-turns on both sides. Raising the tap by two steps adds 5 percent to the high-voltage turns and lowers the output to 395.5 V.',
 r'高圧側はデルタ結線なので、780 回の各巻線には 11 kV 全体がかかります。1 回あたり \(11000/780=14.10\) V で、そのためには \(\Phi_m=14.10\sqrt2/(2\pi\cdot50)=0.0635\) Wb が必要です。断面積 0.040 m\(^2\) の脚では、最大磁束密度は \(0.0635/0.040=1.59\) T です。\(\omega t=30^\circ\) では、3 本の脚の磁束は \(0.0550\)、\(0\)、\(-0.0550\) Wb です。スター結線の 17 回の低圧巻線は、1 相あたり \(17\times14.10=239.7\) V、線間で \(\sqrt3\times239.7=415.2\) V を与えます。全負荷では高圧線に \(10^6/(\sqrt3\times11000)=52.5\) A、デルタの各巻線に \(30.3\) A、低圧の各巻線に \(30.3\times780/17=1390\) A が流れ、両側とも \(23\,636\) アンペア回数です。タップを 2 段上げると高圧巻線の巻数が 5 パーセント増え、出力は 395.5 V に下がります。',
 r'The transformer is a generic design with realistic proportions, not a particular product, and the winding and coil counts are reduced for drawing. The calculation is for an ideal transformer: it leaves out the magnetizing current (well under 1 percent of rated current here), the resistance and leakage reactance of the windings, which lower the output by a few percent at full load, and the 30 degree phase shift between the two sides that the delta-star connection introduces.',
 r'変圧器は現実的な比率をもつ一般的な設計で、特定の製品ではありません。巻線やコイルの数は描くために減らしています。計算は理想変圧器のもので、励磁電流（ここでは定格電流の 1 パーセントを十分下回ります）、全負荷で出力を数パーセント下げる巻線の抵抗と漏れリアクタンス、デルタ・スター結線が両側の間に生む 30 度の位相のずれは省いています。',
 'Why does a three-phase transformer not need a return limb for the flux?','三相変圧器に磁束の帰り道となる脚が要らないのはなぜですか？',
 r'The three limb fluxes are equal sinusoids a third of a cycle apart, and such a set sums to zero at every instant, so the flux leaving the top of one limb is exactly what the other two need to return.',
 r'3 本の脚の磁束は、互いに 3 分の 1 周期ずれた等しい正弦波で、そのような組はどの瞬間にも和が 0 になるので、1 本の脚の上端から出る磁束が、ちょうど残りの 2 本が戻すのに必要な量になるからです。',
 [p('theta',r'Phase angle \(\omega t\) (°)',r'位相角 \(\omega t\)（°）',0,360,1,30),p('tap','Tap position (2.5 % per step)','タップ位置（1 段 2.5 %）',-2,2,1,0),p('load','Load (fraction of 1 MVA)','負荷（1 MVA に対する割合）',0,1.25,0.05,1)]),
L('pt-transmission','2. Why transmit at high voltage','2. なぜ高電圧で送電するのか',
 r"""A power station must deliver \(P\) to a town \(d\) kilometers away along a three-phase line. The current in each conductor is fixed by the power and the voltage, \(I=P/\sqrt3\,V_L\cos\varphi\), and each conductor of resistance \(R=r\,d\) turns \(I^2R\) into heat. The loss is therefore \(P^2R/V_L^2\cos^2\varphi\): for the same power and the same wire, doubling the voltage cuts the loss to a quarter.

Try: Drag the town across the map, choose the transmission voltage and watch the current, the heat and the delivered power.

That inverse square is the reason for every transformer between the generator and the socket. Generators work best at 15 to 25 kV, a step-up transformer at the station raises this to a transmission voltage of hundreds of kilovolts, and step-down transformers bring it to distribution levels near the load. The voltage cannot rise without limit: higher voltages need taller towers, longer insulator strings and wider spacing, and above about 500 kV the air around the conductors begins to ionize.""",
 r"""発電所は、\(d\) キロメートル離れた町に三相の送電線で電力 \(P\) を届けなければなりません。各導体の電流は電力と電圧で決まり、\(I=P/\sqrt3\,V_L\cos\varphi\) です。抵抗 \(R=r\,d\) の各導体は \(I^2R\) を熱に変えます。したがって損失は \(P^2R/V_L^2\cos^2\varphi\) で、同じ電力と同じ電線なら、電圧を 2 倍にすると損失は 4 分の 1 になります。

試す：町を地図の上でドラッグし、送電電圧を選んで、電流、熱、届く電力を見てください。

この逆 2 乗こそが、発電機からコンセントまでの間にあるすべての変圧器の理由です。発電機は 15 から 25 kV で最もよく働き、発電所の昇圧変圧器がそれを数百キロボルトの送電電圧に上げ、負荷の近くの降圧変圧器が配電の電圧まで下げます。電圧は限りなく上げられるわけではありません。高い電圧には、より高い鉄塔、より長いがいし連、より広い間隔が必要で、約 500 kV を超えると導体の周りの空気が電離し始めます。""",
 [('Line current','線電流',r"I=\frac{P}{\sqrt3\,V_L\cos\varphi}"),
  ('Power lost in the line','送電線の損失',r"P_{\rm loss}=3I^2R=\frac{P^2R}{V_L^2\cos^2\varphi}"),
  ('Resistance of the line','送電線の抵抗',r"R=r\,d"),
  ('Fraction lost','損失の割合',r"\frac{P_{\rm loss}}{P}=\frac{P\,r\,d}{V_L^2\cos^2\varphi}\propto V_L^{-2}")],
 r'Send 500 MW 200 km on a line with \(r=0.035\ \Omega\)/km per phase, so \(R=7\ \Omega\), at power factor 0.95. At 330 kV the current is \(5\times10^8/(\sqrt3\times330\,000\times0.95)=921\) A and the loss \(3\times921^2\times7=17.8\) MW, 3.6 percent. At 500 kV it is 608 A and 7.8 MW, 1.6 percent. At 132 kV the same line would need 2302 A, beyond its thermal rating of 1800 A, and would lose 111 MW, 22 percent. At 11 kV the current would be 27.6 kA and the calculated loss thirty times the power sent: such a line could not work at all.',
 r'\(r=0.035\ \Omega\)/km（1 相あたり）の送電線で、つまり \(R=7\ \Omega\) で、力率 0.95 で 500 MW を 200 km 送ります。330 kV では電流は \(5\times10^8/(\sqrt3\times330\,000\times0.95)=921\) A、損失は \(3\times921^2\times7=17.8\) MW で 3.6 パーセントです。500 kV では 608 A、7.8 MW で 1.6 パーセントです。132 kV では同じ送電線に 2302 A が必要で、熱的な定格 1800 A を超え、111 MW、22 パーセントを失います。11 kV では電流は 27.6 kA、計算上の損失は送る電力の 30 倍になります。このような送電線はまったく成り立ちません。',
 r'The same conductor is used at every voltage to isolate the effect of voltage; real lower-voltage lines use smaller conductors and carry less power over shorter distances. The model counts only resistive loss: it leaves out the voltage drop and reactive power of the line inductance, corona loss and the losses in the transformers themselves (each well under 1 percent). The map is schematic.',
 r'電圧の効果だけを取り出すため、どの電圧でも同じ導体を使っています。実際の低い電圧の送電線は、より細い導体で、より少ない電力を、より短い距離に送ります。モデルは抵抗による損失だけを数えていて、線路のインダクタンスによる電圧降下と無効電力、コロナ損、変圧器自身の損失（それぞれ 1 パーセントを十分下回ります）は省いています。地図は模式的なものです。',
 'If the transmission voltage is doubled, what happens to the resistive loss for the same power and the same line?','同じ電力、同じ送電線で送電電圧を 2 倍にすると、抵抗による損失はどうなりますか？',
 r'It falls to a quarter: the current halves for the same power, and the loss goes as the square of the current.',
 r'4 分の 1 になります。同じ電力なら電流が半分になり、損失は電流の 2 乗に比例するからです。',
 [p('P','Power sent (MW)','送る電力（MW）',50,2000,50,500),c('kv','Line voltage (kV)','線間電圧（kV）',0,6,1,5,[['11','11'],['33','33'],['66','66'],['132','132'],['220','220'],['330','330'],['500','500']]),p('d','Distance (km)','距離（km）',20,600,10,200)]),
L('pt-magnetizing','3. Magnetizing current, the B–H loop and core loss','3. 励磁電流、B–H ループ、鉄損',
 r"""With no load at all, a transformer still draws a small current from the supply. The voltage fixes the flux, so the core’s flux density is forced to follow a sine wave, \(B=B_p\sin\omega t\), and the steel answers with whatever field \(H\) its magnetization curve demands; by Ampère’s law the current is \(i=Hl/N\).

Try: Press Play to walk round the loop.

Below about 1.5 T grain-oriented steel needs only a few tens of amperes per meter, and the current is small and nearly sinusoidal. As \(B_p\) approaches saturation the curve bends over, the steel needs much more field at the peaks of each cycle, and the current grows into sharp spikes rich in the third harmonic.

The steel is also lossy. Walking round the hysteresis loop costs the area of the loop in every cycle, an energy per cycle that grows about as \(B_p^{1.6}\), and the changing flux drives eddy currents round each lamination, which cost power as \(f^2d^2\). That is why cores are built from sheets a few tenths of a millimeter thick with silicon added to raise their resistivity.""",
 r"""まったく負荷がなくても、変圧器は電源から小さな電流を引きます。電圧が磁束を決めるので、鉄心の磁束密度は正弦波 \(B=B_p\sin\omega t\) に従わされ、鋼は磁化曲線が要求するだけの磁界 \(H\) で応えます。アンペールの法則により電流は \(i=Hl/N\) です。

試す：Play を押してループを 1 周してください。

約 1.5 T より下では、方向性電磁鋼板には数十アンペア毎メートルしか要らず、電流は小さく、ほぼ正弦波です。\(B_p\) が飽和に近づくと曲線は寝てしまい、鋼は各周期の頂点でずっと大きな磁界を必要とし、電流は第 3 高調波を多く含む鋭いスパイクに育ちます。

鋼には損失もあります。ヒステリシスループを 1 周すると、周期ごとにループの面積だけのエネルギーがかかり、これはおよそ \(B_p^{1.6}\) に比例して増えます。また変化する磁束は各積層板の中に渦電流を流し、その損失は \(f^2d^2\) に比例します。鉄心が厚さ十分の数ミリメートルの板で作られ、抵抗率を上げるためにケイ素が加えられているのは、このためです。""",
 [('Flux density','磁束密度',r"B=B_p\sin\omega t"),
  ('Magnetic field','磁界',r"\begin{aligned}H={}&H_{\rm an}(B)\\&{}+\Bigl(H_c+\frac{\sigma d^2}{12}B_p\omega\Bigr)\cos\omega t\end{aligned}"),
  ('Magnetizing current','励磁電流',r"i=\frac{Hl}{N}"),
  ('Hysteresis loss','ヒステリシス損',r"p_h=\frac{f}{\rho_m}\oint H\,dB\propto fB_p^{1.6}"),
  ('Eddy-current loss','渦電流損',r"p_e=\frac{\pi^2\sigma d^2f^2B_p^2}{6\rho_m}")],
 r'At the transformer’s working flux density of 1.6 T, 50 Hz and 0.27 mm laminations, the model steel needs 25 A/m at the peak of its magnetization curve and a quadrature field of amplitude 21.9 A/m to drive it round the loop; the total field peaks at 32.5 A/m. Over a 2.4 m flux path and the 780-turn winding, the no-load current peaks at \(32.5\times2.4/780=0.10\) A, 0.071 A rms, about 0.23 percent of the rated winding current, with a third harmonic under 1 percent. The losses are 0.51 W/kg of hysteresis and 0.21 W/kg of eddy current, 0.72 W/kg in all. Push the flux to 1.8 T and the peak current nearly quadruples to 0.38 A with a third harmonic of 39 percent. At 400 Hz with the same sheets, the eddy loss rises to 13.4 W/kg, which is why aircraft transformers use thinner laminations.',
 r'変圧器の動作磁束密度 1.6 T、50 Hz、厚さ 0.27 mm の積層板では、モデルの鋼は、磁化曲線の頂点で 25 A/m の磁界と、ループを回るための振幅 21.9 A/m の直交する磁界を必要とし、全体の磁界の最大値は 32.5 A/m です。2.4 m の磁路と 780 回の巻線で、無負荷電流の最大値は \(32.5\times2.4/780=0.10\) A、実効値 0.071 A で、巻線の定格電流の約 0.23 パーセントです。第 3 高調波は 1 パーセント未満です。損失はヒステリシスが 0.51 W/kg、渦電流が 0.21 W/kg で、合計 0.72 W/kg です。磁束密度を 1.8 T まで上げると、電流の最大値はほぼ 4 倍の 0.38 A になり、第 3 高調波は 39 パーセントになります。同じ板で 400 Hz にすると、渦電流損は 13.4 W/kg に上がります。航空機の変圧器が、より薄い積層板を使うのはこのためです。',
 r'The magnetization curve is a smooth fit to typical grain-oriented steel, and the hysteresis is represented by an elliptical loop with the same area as the real one; real loops are squarer and their currents somewhat more distorted. The eddy loss is the classical value for a uniform sheet; real steels add an excess loss from domain-wall motion of comparable size, and the joints in a real core raise the magnetizing current.',
 r'磁化曲線は典型的な方向性電磁鋼板への滑らかな当てはめで、ヒステリシスは実際のものと同じ面積をもつ楕円形のループで表しています。実際のループはもっと角ばっていて、電流はいくらか大きくひずみます。渦電流損は一様な板に対する古典的な値です。実際の鋼では磁壁の運動による同程度の大きさの異常損が加わり、実際の鉄心の継ぎ目は励磁電流を増やします。',
 'Why does the no-load current become peaky when the core is driven harder?','鉄心を強く励磁すると、無負荷電流がとがるのはなぜですか？',
 r'The flux density is forced to stay sinusoidal by the supply voltage, but near saturation each extra bit of flux density needs a great deal more field, so the field, and the current that makes it, shoots up at the peaks of each cycle.',
 r'磁束密度は電源電圧によって正弦波に保たれますが、飽和の近くでは磁束密度をわずかに増やすのにずっと大きな磁界が必要になるので、磁界と、それを生む電流が、各周期の頂点で急に大きくなるからです。',
 [p('Bp',r'Peak flux density \(B_p\) (T)',r'最大磁束密度 \(B_p\)（T）',0.6,1.95,0.01,1.6),p('f',r'Frequency \(f\) (Hz)',r'周波数 \(f\)（Hz）',10,400,5,50),p('t',r'Lamination thickness \(d\) (mm)',r'積層板の厚さ \(d\)（mm）',0.18,0.5,0.01,0.27)])])
