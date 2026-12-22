# Scheduled addition: quantum information (exec'd by build.py after batch-six.py).
extra_sources['chsh']=('Clauser, Horne, Shimony and Holt · Proposed experiment to test local hidden-variable theories (Physical Review Letters, 1969)','https://doi.org/10.1103/PhysRevLett.23.880')
extra_sources['teleportation']=('Bennett, Brassard, Crépeau, Jozsa, Peres and Wootters · Teleporting an unknown quantum state via dual classical and Einstein-Podolsky-Rosen channels (Physical Review Letters, 1993)','https://doi.org/10.1103/PhysRevLett.70.1895')
add_expansion('quantum-information','Quantum information: entanglement and its limits','量子情報：もつれとその限界','What two entangled qubits can do that no classical pair can: correlations beyond any local model, teleporting a state with two classical bits and a shared pair, and a number, the entanglement entropy, that no local operation can change.','もつれた二つの量子ビットにできて、古典的な対にはできないことを扱います。どんな局所モデルも超える相関、共有した対と古典ビット二つによる状態のテレポーテーション、そしてどんな局所操作でも変えられない量、もつれエントロピーです。','physics','Quantum mechanics and information theory','量子力学と情報理論','Nielsen and Chuang · Quantum Computation and Quantum Information (Cambridge University Press, 2010)','https://doi.org/10.1017/CBO9780511976667',[
L('chsh','1. Bell’s inequality: the CHSH game','1. ベルの不等式：CHSH ゲーム',
 r"""Alice and Bob each hold one qubit of the pair Φ⁺ = (|00⟩ + |11⟩)/√2 and each measures spin along a direction in the x-z plane: Alice at angle a or a′, Bob at b or b′. Every outcome is ±1 and the correlation is E(a, b) = cos(a − b).

Try: Drag the four settings on the dials and watch S on the right.

Any theory in which each outcome is fixed in advance by a shared hidden variable gives |S| ≤ 2, the gray band; the orange curve is one such model, with the hidden variable a uniformly random angle. Move b′ towards 135° and the quantum S climbs past 2 to its ceiling 2√2.""",
 r"""アリスとボブは対 Φ⁺ = (|00⟩ + |11⟩)/√2 の量子ビットを一つずつ持ち、それぞれ x-z 平面内の方向に沿ってスピンを測ります。アリスは角度 a か a′、ボブは b か b′ です。結果はどれも ±1 で、相関は E(a, b) = cos(a − b) になります。

試す：ダイヤルの四つの設定をドラッグし、右の S を見てください。

共有された隠れた変数によって各結果があらかじめ決まっている理論では、必ず |S| ≤ 2 で、これが灰色の帯です。橙の曲線はそのようなモデルの一例で、隠れた変数は一様にランダムな角度です。b′ を 135° に近づけると、量子的な S は 2 を超えて上限の 2√2 まで上がります。""",
 [('CHSH quantity','CHSH の量',r"\begin{aligned}S={}&E(a,b)-E(a,b')\\&{}+E(a',b)+E(a',b')\end{aligned}"),
  ('Quantum correlation','量子相関',r"E_{\Phi^{+}}(a,b)=\cos(a-b)"),
  ('Classical and quantum bounds','古典と量子の限界',r"|S_{\mathrm{LHV}}|\le 2<|S_{Q}|\le 2\sqrt2")],
 r'At \(a=0^\circ,\ a^{\prime}=90^\circ,\ b=45^\circ,\ b^{\prime}=135^\circ\) every angle difference is \(45^\circ\) except \(a-b^{\prime}=-135^\circ\), so \(S=\tfrac{\sqrt2}{2}+\tfrac{\sqrt2}{2}+\tfrac{\sqrt2}{2}+\tfrac{\sqrt2}{2}=2\sqrt2\approx2.828\). The hidden-variable model at the same settings gives \(E=1-2\cdot45/180=\tfrac12\) three times and \(-\tfrac12\) once, so \(S=2\) exactly: the classical bound, not beyond it.',
 r'\(a=0^\circ,\ a^{\prime}=90^\circ,\ b=45^\circ,\ b^{\prime}=135^\circ\) では、\(a-b^{\prime}=-135^\circ\) 以外の角度差はすべて \(45^\circ\) なので、\(S=\tfrac{\sqrt2}{2}+\tfrac{\sqrt2}{2}+\tfrac{\sqrt2}{2}+\tfrac{\sqrt2}{2}=2\sqrt2\approx2.828\) です。同じ設定で隠れた変数モデルは \(E=1-2\cdot45/180=\tfrac12\) が三つと \(-\tfrac12\) が一つなので、\(S\) はちょうど \(2\) です。古典限界そのもので、それを超えはしません。',
 r'The orange curve is one classical model, not all of them: the bound \(|S|\le2\) holds for every local deterministic or stochastic assignment, which is what makes the violation decisive. The quantum values assume perfect detectors and a perfectly prepared \(\Phi^{+}\); real experiments must also close the locality and detection loopholes, which this page does not model. Settings on the same dial that coincide give \(S=\pm2\) for either theory.',
 r'橙の曲線は古典モデルの一例であって、すべてではありません。限界 \(|S|\le2\) は局所的な決定論的または確率的な割り当てのすべてに対して成り立ち、だからこそ破れが決定的なのです。量子的な値は完全な検出器と完全に用意された \(\Phi^{+}\) を仮定しています。実際の実験では局所性と検出の抜け穴も塞ぐ必要があり、このページではそれを扱いません。同じダイヤルの二つの設定が一致すると、どちらの理論でも \(S=\pm2\) になります。',
 'Why can the quantum S never exceed 2√2, however the four angles are chosen?','四つの角度をどう選んでも量子的な S が 2√2 を超えられないのはなぜですか？',
 r'Write \(S\) as the expectation of the operator \(\mathcal B=A\otimes(B-B^{\prime})+A^{\prime}\otimes(B+B^{\prime})\) with \(A^2=B^2=I\). Then \(\mathcal B^2=4I-[A,A^{\prime}]\otimes[B,B^{\prime}]\), and each commutator has norm at most \(2\), so \(\|\mathcal B^2\|\le8\) and \(|\langle\mathcal B\rangle|\le2\sqrt2\). This is Tsirelson’s bound; equality needs anticommuting settings, which is exactly the \(90^\circ\) spacing on each dial.',
 r'\(S\) を作用素 \(\mathcal B=A\otimes(B-B^{\prime})+A^{\prime}\otimes(B+B^{\prime})\) の期待値と見ます。ここで \(A^2=B^2=I\) です。すると \(\mathcal B^2=4I-[A,A^{\prime}]\otimes[B,B^{\prime}]\) で、各交換子のノルムは高々 \(2\) なので、\(\|\mathcal B^2\|\le8\)、つまり \(|\langle\mathcal B\rangle|\le2\sqrt2\) です。これがツィレルソンの限界で、等号には反交換する設定が必要です。それが各ダイヤルでの \(90^\circ\) 間隔にほかなりません。',
 [p('a','Alice’s setting a (degrees)','アリスの設定 a（度）',0,360,1,0),p('ap','Alice’s setting a′ (degrees)','アリスの設定 a′（度）',0,360,1,90),p('b','Bob’s setting b (degrees)','ボブの設定 b（度）',0,360,1,45),p('bp','Bob’s setting b′ (degrees)','ボブの設定 b′（度）',0,360,1,125),c('model','Plotted curve','描く曲線',0,1,1,0,[['quantum','量子'],['hidden variables','隠れた変数']])]),
L('teleportation','2. Teleportation, step by step','2. テレポーテーションを一歩ずつ',
 r"""Alice holds an unknown qubit |ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩ and shares the pair Φ⁺ with Bob.

Try: Set |ψ⟩ by dragging the gold tip on the Bloch sphere, then step through the circuit: a CNOT from ψ onto her half of the pair, a Hadamard on ψ, a measurement of both her qubits, and finally Bob’s correction X^{m₂} Z^{m₁}.

The bar chart shows all eight amplitudes of the three-qubit state at the current step, and the orange arrow is Bob’s qubit. Choose the outcome Alice sees and notice that before the correction Bob holds |ψ⟩ turned by a Pauli operator, and after it he holds |ψ⟩ exactly, for every one of the four outcomes.""",
 r"""アリスは未知の量子ビット |ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩ を持ち、ボブと対 Φ⁺ を共有しています。

試す：ブロッホ球の金色の先端をドラッグして |ψ⟩ を決め、回路を一歩ずつ進めてください。ψ を制御にして対の片割れへ CNOT、ψ にアダマール、アリスの二つの量子ビットの測定、最後にボブの補正 X^{m₂} Z^{m₁} です。

棒グラフは現在のステップにおける三量子ビット状態の八つの振幅すべてで、橙の矢印がボブの量子ビットです。アリスの見る結果を選び、補正の前にはボブがパウリ作用素で回された |ψ⟩ を持ち、補正の後には四つの結果のどれでも正確に |ψ⟩ を持つことを確かめてください。""",
 [('State before the measurement','測定前の状態',r"\begin{aligned}&(H\otimes I\otimes I)\,\mathrm{CNOT}_{\psi\to A}\,|\psi\rangle|\Phi^{+}\rangle\\&\quad=\frac12\sum_{m_1,m_2\in\{0,1\}}|m_1m_2\rangle\otimes X^{m_2}Z^{m_1}|\psi\rangle\end{aligned}"),
  ("Bob's qubit alone",'ボブの量子ビットだけの状態',r"\rho_B=\operatorname{Tr}_{\psi A}|\Psi\rangle\langle\Psi|=\tfrac12 I")],
 r'Take \(\theta=60^\circ,\ \varphi=0\), so \(|\psi\rangle=0.866|0\rangle+0.5|1\rangle\) with Bloch vector \((0.866,0,0.5)\). If Alice reads \(m_1m_2=01\), Bob holds \(X|\psi\rangle=0.5|0\rangle+0.866|1\rangle\), Bloch vector \((0.866,0,-0.5)\), and his fidelity with \(|\psi\rangle\) is only \(|0.866\cdot0.5+0.5\cdot0.866|^2=0.75\). One \(X\) restores \(|\psi\rangle\) and the fidelity becomes \(1\). Each outcome occurs with probability \(\tfrac14\) whatever \(|\psi\rangle\) is.',
 r'\(\theta=60^\circ,\ \varphi=0\) とすると \(|\psi\rangle=0.866|0\rangle+0.5|1\rangle\) で、ブロッホベクトルは \((0.866,0,0.5)\) です。アリスが \(m_1m_2=01\) を読むと、ボブは \(X|\psi\rangle=0.5|0\rangle+0.866|1\rangle\)、ブロッホベクトル \((0.866,0,-0.5)\) を持ち、\(|\psi\rangle\) との忠実度は \(|0.866\cdot0.5+0.5\cdot0.866|^2=0.75\) にすぎません。\(X\) を一度かけると \(|\psi\rangle\) が戻り、忠実度は \(1\) になります。各結果は \(|\psi\rangle\) が何であれ確率 \(\tfrac14\) で起こります。',
 r'Nothing travels faster than light: until the two classical bits arrive, Bob’s reduced state is \(\tfrac12I\), computed here by tracing out Alice’s qubits, and it carries no information about \(|\psi\rangle\). The original is destroyed by Alice’s measurement, as the no-cloning theorem demands. The simulation is exact for pure states and ideal gates; noise in the shared pair lowers the final fidelity below \(1\).',
 r'光より速く伝わるものは何もありません。古典ビット二つが届くまで、ボブの縮約状態は \(\tfrac12I\) で、ここではアリスの量子ビットをトレースアウトして計算しています。そこには \(|\psi\rangle\) の情報がまったく含まれません。元の状態はアリスの測定で壊れ、これは複製不可能定理の要請どおりです。このシミュレーションは純粋状態と理想的なゲートに対して厳密で、共有する対に雑音があれば最終的な忠実度は \(1\) を下回ります。',
 'Why does Alice’s measurement outcome tell her nothing about |ψ⟩?','アリスの測定結果が |ψ⟩ について何も教えないのはなぜですか？',
 r'After the CNOT and Hadamard the state is \(\tfrac12\sum|m_1m_2\rangle\otimes X^{m_2}Z^{m_1}|\psi\rangle\), and each of the four branches has norm \(\tfrac12\) because the Paulis are unitary. So every outcome has probability \(\tfrac14\) independent of \(\theta\) and \(\varphi\). The two bits say which Pauli Bob must undo, not what \(|\psi\rangle\) is.',
 r'CNOT とアダマールの後の状態は \(\tfrac12\sum|m_1m_2\rangle\otimes X^{m_2}Z^{m_1}|\psi\rangle\) で、パウリ作用素がユニタリなので四つの枝のノルムはどれも \(\tfrac12\) です。したがってどの結果も \(\theta\) と \(\varphi\) によらず確率 \(\tfrac14\) で起こります。二つのビットが伝えるのはボブがどのパウリ作用素を打ち消すべきかであって、\(|\psi\rangle\) が何かではありません。',
 [p('theta','Polar angle θ of |ψ⟩ (degrees)','|ψ⟩ の極角 θ（度）',0,180,1,60),p('phi','Azimuth φ of |ψ⟩ (degrees)','|ψ⟩ の方位角 φ（度）',0,360,1,320),c('step','Step','ステップ',0,4,1,3,[['0 start','0 開始'],['1 CNOT','1 CNOT'],['2 H','2 H'],['3 measure','3 測定'],['4 correct','4 補正']]),c('outcome','Alice’s outcome m₁m₂','アリスの結果 m₁m₂',0,3,1,1,[['00','00'],['01','01'],['10','10'],['11','11']])]),
L('entanglement-entropy','3. Entanglement entropy','3. もつれエントロピー',
 r"""The family |ψ(θ)⟩ = cos θ |00⟩ + sin θ |11⟩ runs from a product state at θ = 0 to the maximally entangled Φ⁺ at θ = 45°. Trace out qubit B and what remains, ρ_A, has eigenvalues cos²θ and sin²θ: a pure state on the surface of the Bloch ball when θ = 0, the center of the ball when θ = 45°.

Try: Drag θ on the dial and watch the Bloch vector shrink, the bars equalize and the entropy S(ρ_A) rise to one bit.

Then turn the slider β, a rotation of qubit B alone: every amplitude changes, and neither S, nor C, nor the Bloch vector moves.""",
 r"""族 |ψ(θ)⟩ = cos θ |00⟩ + sin θ |11⟩ は、θ = 0 の積状態から θ = 45° の最大にもつれた Φ⁺ まで走ります。量子ビット B をトレースアウトすると残る ρ_A の固有値は cos²θ と sin²θ です。θ = 0 ではブロッホ球の表面の純粋状態、θ = 45° では球の中心になります。

試す：ダイヤルで θ をドラッグして、ブロッホベクトルが縮み、棒がそろい、エントロピー S(ρ_A) が 1 ビットまで上がるのを見てください。

次にスライダー β、つまり量子ビット B だけの回転を回してください。振幅はすべて変わりますが、S も C もブロッホベクトルもまったく動きません。""",
 [('Reduced state','縮約状態',r"\rho_A=\operatorname{Tr}_B|\psi\rangle\langle\psi|"),
  ('Entropy','エントロピー',r"S(\rho_A)=-\sum_i\lambda_i\log_2\lambda_i"),
  ('Concurrence','コンカレンス',r"\begin{aligned}C&=2\,|\psi_{00}\psi_{11}-\psi_{01}\psi_{10}|\\&=|\sin2\theta|\end{aligned}"),
  ('Length of the Bloch vector','ブロッホベクトルの長さ',r"|\vec r_A|=\sqrt{1-C^{2}}")],
 r'At \(\theta=30^\circ\): \(\lambda_1=\cos^2 30^\circ=0.75\), \(\lambda_2=0.25\), so \(S=-0.75\log_2 0.75-0.25\log_2 0.25=0.311+0.5=0.811\) bits, \(C=\sin60^\circ=0.866\), and \(|\vec r_A|=\sqrt{1-0.75}=0.5=\cos60^\circ\), the Bloch vector of \(\operatorname{diag}(0.75,0.25)\). Rotating B by any \(\beta\) leaves all four numbers unchanged.',
 r'\(\theta=30^\circ\) では \(\lambda_1=\cos^2 30^\circ=0.75\)、\(\lambda_2=0.25\) なので、\(S=-0.75\log_2 0.75-0.25\log_2 0.25=0.311+0.5=0.811\) ビット、\(C=\sin60^\circ=0.866\)、\(|\vec r_A|=\sqrt{1-0.75}=0.5=\cos60^\circ\) で、これは \(\operatorname{diag}(0.75,0.25)\) のブロッホベクトルです。B をどんな \(\beta\) で回しても、この四つの数は変わりません。',
 r'The entropy of a reduced state measures entanglement only for pure states of the pair. For a mixed two-qubit state, \(S(\rho_A)\) can be large with no entanglement at all, and one must use the concurrence with Wootters’ spin-flip formula on the full \(\rho\); the formula \(C=2|\psi_{00}\psi_{11}-\psi_{01}\psi_{10}|\) drawn here is its pure-state case. The Bloch ball is shown as a cross-section through the \(x\)-\(z\) plane, which contains \(\vec r_A\) because every amplitude is real.',
 r'縮約状態のエントロピーがもつれの尺度になるのは、対が純粋状態のときだけです。混合した二量子ビット状態では、もつれがまったくなくても \(S(\rho_A)\) が大きくなり得るので、完全な \(\rho\) に対するウッターズのスピン反転公式によるコンカレンスを使わなければなりません。ここで描く \(C=2|\psi_{00}\psi_{11}-\psi_{01}\psi_{10}|\) はその純粋状態の場合です。ブロッホ球は \(x\)-\(z\) 平面での断面として示しています。振幅がすべて実数なので、\(\vec r_A\) はこの平面に含まれます。',
 'Why do ρ_A and ρ_B always have the same eigenvalues, even though the two qubits may be treated quite differently?','二つの量子ビットの扱いがまったく異なっていても、ρ_A と ρ_B の固有値が常に同じなのはなぜですか？',
 r'By the Schmidt decomposition any pure state of the pair can be written \(\sum_i\sqrt{\lambda_i}\,|u_i\rangle|v_i\rangle\) with orthonormal \(u_i\) and \(v_i\), and then \(\rho_A=\sum\lambda_i|u_i\rangle\langle u_i|\), \(\rho_B=\sum\lambda_i|v_i\rangle\langle v_i|\). The \(\lambda_i\) are the same list; only the bases differ. Here \(\sqrt{\lambda_i}\) are \(\cos\theta\) and \(\sin\theta\), and the rotation \(\beta\) merely changes the \(v_i\).',
 r'シュミット分解により、対の任意の純粋状態は正規直交な \(u_i\)、\(v_i\) を用いて \(\sum_i\sqrt{\lambda_i}\,|u_i\rangle|v_i\rangle\) と書けます。すると \(\rho_A=\sum\lambda_i|u_i\rangle\langle u_i|\)、\(\rho_B=\sum\lambda_i|v_i\rangle\langle v_i|\) です。\(\lambda_i\) は同じ並びで、基底だけが異なります。ここでは \(\sqrt{\lambda_i}\) が \(\cos\theta\) と \(\sin\theta\) で、回転 \(\beta\) は \(v_i\) を変えるだけです。',
 [p('theta','Schmidt angle θ (degrees)','シュミット角 θ（度）',0,90,0.5,30),p('beta','Local rotation of B, β (degrees)','B の局所回転 β（度）',0,360,1,0),c('preset','Named state','名前のある状態',0,2,1,0,[['as set by θ','θ のとおり'],['Φ⁺, θ = 45°','Φ⁺、θ = 45°'],['product |00⟩, θ = 0','積状態 |00⟩、θ = 0']])])])
