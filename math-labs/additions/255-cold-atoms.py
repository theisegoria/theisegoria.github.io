# Addition by hand: Cold atoms (exec'd by build.py). All three labs are 3D.
add_expansion('cold-atoms','Cold atoms: stopping matter with light','冷却原子：光で物質を止める',r"""A laser can burn through steel, yet it can also make the coldest matter known. The trick is that light carries momentum. Each photon an atom absorbs gives it a tiny push, about \(6\) millimeters per second for rubidium, and an atom in resonant light can take up millions of photons in a second.

The push alone would only shove atoms along. To cool them, the push must depend on how each atom moves. Tune the laser slightly below the atom’s resonance and it does: an atom moving toward the beam sees the light shifted up in frequency, closer to resonance, and absorbs more of it. Surround the atom with beams, and whichever way it goes, light holds it back.

Within a few thousandths of a second a gas at the temperature of the laboratory air is slowed to a crawl, a few ten-thousandths of a degree above absolute zero. A magnetic field that grows from zero at the center then turns the slowing light into a trap. From there other methods lead further down, until the waves of neighboring atoms overlap and the whole cloud behaves as one matter wave.

The experiments slow atoms with one, two and three pairs of laser beams, hold a cloud between two coils and let you pull it off center, and lay atoms into a crystal made of light to see whether they still share a common wave.""",r"""レーザーは鋼鉄を焼き切ることもできますが、知られている中で最も冷たい物質を作ることもできます。鍵は、光が運動量を運ぶことです。原子は光子を 1 個吸収するたびに、ルビジウムなら毎秒約 \(6\) ミリメートルというわずかな速さの変化を受けます。共鳴する光の中では、1 秒に何百万個もの光子を吸収できます。

押すだけでは、原子は流されていくだけです。冷やすには、押す力が原子の動きによって変わらなければなりません。レーザーを原子の共鳴より少し低い振動数に合わせると、そうなります。光に向かって進む原子には光の振動数が高く見え、共鳴に近づいて、より多く吸収されます。原子を光で囲めば、どちらへ動いても光が引き止めます。

こうして数ミリ秒のうちに、実験室の空気と同じ温度の気体が、絶対零度より 1 万分の数度だけ高いところまで減速します。さらに、中心で 0 になり外へ行くほど強くなる磁場を加えると、減速する光がトラップに変わります。その先は別の方法で冷やし、やがて隣り合う原子の波が重なって、雲全体が 1 つの物質波としてふるまうようになります。

ここでの実験では、1 組、2 組、3 組のレーザー光で原子を減速し、2 つのコイルの間に雲を捕まえて中心から引き離し、光でできた結晶に原子を並べて、まだ共通の波を分かち合っているかを確かめます。""",'physics','Atomic energy levels and resonance; the photoelectric effect and photon momentum; the Doppler effect; magnetic field of a coil; waves and interference','原子の準位と共鳴、光子とその運動量、ドップラー効果、コイルの磁場、波と干渉','W. D. Phillips · Laser cooling and trapping of neutral atoms (Nobel Lecture, 1997)','https://www.nobelprize.org/uploads/2018/06/phillips-lecture.pdf',[
L('ca-molasses','1. Optical molasses: light as syrup','1. 光の糖蜜：シロップのように働く光',
 r"""Two laser beams of the same color shine on an atom from opposite sides. Their color is slightly redder than the light the atom absorbs best. If the atom stands still, both beams push equally and nothing happens.

Try: Start with one pair of beams, then add the second and the third, and see which directions are cooled.

Now let the atom move to the right. The beam it runs into looks bluer to it, closer to resonance, and the beam from behind looks redder still. It absorbs more photons from the front than from behind, and it slows down. For small speeds the net force is proportional to the speed, \(F=-\alpha v\), which is the law of friction in a thick liquid. The arrangement is called optical molasses.

After each absorption the atom sends the photon out again in a random direction, and gets a kick from that too. These kicks average to zero as a push, but they never stop, so they keep the atom jiggling. Friction and kicks balance at a temperature that is lowest when the laser is tuned half a linewidth below resonance: \(T_D=\hbar\Gamma/2k_B\), which is \(146\) µK for rubidium.

Molasses slows atoms but does not hold them. There is friction everywhere and a restoring force nowhere, so the cloud spreads slowly, like a drop of ink in honey.""",
 r"""同じ色の 2 本のレーザー光が、両側から原子を照らしています。色は、原子が最もよく吸収する光よりわずかに赤くしてあります。原子が止まっていれば、両方の光が同じだけ押すので何も起こりません。

試す：まず 1 組の光で始め、2 組目、3 組目を加えて、どの方向が冷えるかを見てください。

原子が右へ動くとします。向かってくる光は青く、つまり共鳴に近く見え、後ろからの光はさらに赤く見えます。原子は前からの光子を後ろからより多く吸収し、減速します。速さが小さいとき、合力は速さに比例し \(F=-\alpha v\) となります。これは、粘り気の強い液体の中での摩擦の法則です。この配置は光の糖蜜と呼ばれます。

原子は吸収のたびに光子を無作為な向きへ放出し、そのときも反跳を受けます。反跳は平均すると 0 ですが、決して止まらないので、原子は揺れ続けます。摩擦と反跳がつり合う温度は、レーザーを共鳴より線幅の半分だけ低く合わせたときに最も低くなり、\(T_D=\hbar\Gamma/2k_B\)、ルビジウムでは \(146\) µK です。

光の糖蜜は原子を減速しますが、捕まえてはおけません。摩擦はどこにでもありますが、元へ戻す力はどこにもないので、雲は蜂蜜の中のインクのようにゆっくり広がります。""",
 [('Force of one pair of beams','1 組の光による力',r"\begin{aligned}F&=\frac{\hbar k\Gamma}{2}\,\big[\,g(\delta-kv)\\&\qquad\quad{}-g(\delta+kv)\,\big]\end{aligned}"),
  ('Strength of one beam','光 1 本の強さ',r"g(x)=\frac{s}{1+2Ns+4x^2/\Gamma^2}"),
  ('Slow atoms','遅い原子',r"F\approx-\alpha v"),
  ('Doppler limit','ドップラー限界',r"k_BT_D=\frac{\hbar\Gamma}{2}")],
 r"Rubidium-87 has \(\Gamma=3.81\times10^7\ \mathrm{s^{-1}}\) and \(\lambda=780\) nm, so a photon changes its speed by \(5.9\) mm/s. At \(\delta=-\Gamma\), a beam comes into resonance for atoms moving toward it at \(\Gamma/k=4.7\) m/s. With three pairs of beams at \(s=0.4\) the damping time of a slow atom is \(0.36\) ms and the cloud settles at \(269\) µK. The limit \(146\) µK needs weak beams at \(\delta=-\Gamma/2\).",
 r"ルビジウム 87 では \(\Gamma=3.81\times10^7\ \mathrm{s^{-1}}\)、\(\lambda=780\) nm なので、光子 1 個で速さが \(5.9\) mm/s 変わります。\(\delta=-\Gamma\) のとき、光は、\(\Gamma/k=4.7\) m/s で向かってくる原子と共鳴します。\(s=0.4\) の光が 3 組あるとき、遅い原子の減速の時定数は \(0.36\) ms で、雲は \(269\) µK に落ち着きます。限界の \(146\) µK には、弱い光と \(\delta=-\Gamma/2\) が必要です。",
 r"The model treats rubidium as an atom with two levels and lets all the beams saturate it together. Real rubidium has several ground states, and in polarized beams it is cooled far below the Doppler limit, to a few microkelvin, by a mechanism that this model does not contain. The cloud here starts at a few meters per second; atoms straight from a warm gas are a hundred times faster, and only the slowest are caught.",
 r"このモデルでは、ルビジウムを 2 準位の原子とみなし、すべての光が一緒に原子を飽和させるとしています。実際のルビジウムには複数の基底状態があり、偏光した光の中では、このモデルにない仕組みでドップラー限界よりはるかに低い数 µK まで冷えます。ここでの雲は毎秒数メートルから始めています。暖かい気体から来る原子は 100 倍ほど速く、捕まるのは最も遅いものだけです。",
 'Why must the laser be tuned below resonance, and not above?','レーザーを共鳴より上ではなく、下に合わせなければならないのはなぜですか？',
 r"Motion toward a beam raises the frequency the atom sees. Below resonance that brings the opposing beam closer to resonance, so it pushes harder and the atom slows. Above resonance the opposing beam moves away from resonance and the beam from behind wins, so the atom is driven faster.",
 r"光に向かって動くと、原子から見た振動数は高くなります。共鳴より下なら、向かってくる光が共鳴に近づいて強く押すので、原子は減速します。共鳴より上なら、向かってくる光は共鳴から離れ、後ろからの光が勝って、原子は加速されます。",
 [c('N','Pairs of beams','光の組の数',1,3,1,3,[['1 pair','1 組'],['2 pairs','2 組'],['3 pairs','3 組']]),p('det',r'Detuning \(\delta/\Gamma\)',r'離調 \(\delta/\Gamma\)',-4,2,0.05,-1),p('s',r'Intensity of each beam \(s\)',r'光 1 本の強さ \(s\)',0.05,3,0.05,0.4)]),
L('ca-mot','2. The magneto-optical trap: light and two coils','2. 磁気光学トラップ：光と 2 つのコイル',
 r"""Molasses has no center. To give it one, put the atoms between two coils that carry current in opposite directions. Halfway between them the fields cancel. Away from that point the field grows in every direction.

Try: Drag the gold ball away from the center, let go, and watch the cloud return. Then reverse the current.

A magnetic field splits the excited level of the atom. One part moves down toward the laser’s frequency and the other moves up, by an amount proportional to the distance from the center. Each part absorbs only light whose field turns in one sense, so the two opposed beams are given circular polarizations that drive different parts.

On either side of the center the level that has come down is the one driven by the beam pointing inward. That beam is closer to resonance, so it pushes harder. The result is a force that grows with distance and points home, a spring made of light. Added to the friction of molasses, it gathers slow atoms from the whole width of the beams into a cloud at the center.

The same few parts, invented in 1987, stand at the start of almost every cold-atom experiment and of the fountain clocks that keep the second. The trap is forgiving: beams may be uneven and coils crude. Only the handedness matters. Reverse the current without changing the light, and the trap turns inside out.""",
 r"""光の糖蜜には中心がありません。中心を作るには、逆向きの電流が流れる 2 つのコイルの間に原子を置きます。真ん中では磁場が打ち消し合い、そこから離れると、どの方向にも磁場が強くなります。

試す：金色の球を中心から引き離して放し、雲が戻る様子を見てください。次に、電流を逆にしてください。

磁場は原子の励起準位を分けます。一方はレーザーの振動数へ向かって下がり、もう一方は上がります。その量は中心からの距離に比例します。それぞれの準位は、電場が決まった向きに回る光だけを吸収するので、向かい合う 2 本の光を、別々の準位に働く円偏光にしておきます。

中心のどちら側でも、下がってきた準位を励起するのは内向きの光です。その光が共鳴に近いので、強く押します。こうして、距離とともに大きくなり中心を向く力、つまり光でできたばねが得られます。糖蜜の摩擦と合わさって、光の幅全体から遅い原子を集め、中心に雲を作ります。

1987 年に発明されたこの簡単な装置は、冷却原子のほとんどすべての実験と、秒を刻む原子泉時計の出発点になっています。光が不ぞろいでも、コイルが粗末でも働く、寛容なトラップです。大事なのは回転の向きだけです。光を変えずに電流を逆にすると、トラップは裏返しになります。""",
 [('Zeeman shift','ゼーマンシフト',r"\Delta\omega=\frac{\mu_B}{\hbar}\,\frac{dB}{dz}\,z=\beta z"),
  ('Force','力',r"\begin{aligned}F&=\frac{\hbar k\Gamma}{2}\,\big[\,g(\delta-kv-\beta z)\\&\qquad\quad{}-g(\delta+kv+\beta z)\,\big]\end{aligned}"),
  ('Near the center','中心の近く',r"F\approx-\alpha v-\kappa z,\ \ \kappa=\frac{\alpha\beta}{k}"),
  ('Gradient of the coils','コイルの磁場勾配',r"\frac{dB}{dz}=\frac{3\mu_0NIR^2h}{(R^2+h^2)^{5/2}}")],
 r"The coils have \(N=60\) turns, radius \(R=2.3\) cm, and stand \(h=1.9\) cm above and below the center. At \(1.2\) A the gradient is \(11.5\) G/cm along the axis, and by \(\nabla\cdot\mathbf B=0\) half of that across it. One centimeter from the center the level shifts by \(2.7\) linewidths. With \(\delta=-1.2\,\Gamma\) and \(s=0.6\) the spring and the friction give a trap frequency of \(285\) Hz and a damping rate of \(2540\ \mathrm{s^{-1}}\): the cloud overshoots slightly and is home within about two milliseconds.",
 r"コイルは \(N=60\) 回巻き、半径 \(R=2.3\) cm で、中心から上下に \(h=1.9\) cm 離れています。\(1.2\) A のとき、軸方向の勾配は \(11.5\) G/cm、\(\nabla\cdot\mathbf B=0\) により垂直方向はその半分です。中心から 1 cm で準位は線幅の \(2.7\) 倍ずれます。\(\delta=-1.2\,\Gamma\)、\(s=0.6\) では、ばねと摩擦から振動数 \(285\) Hz、減衰の速さ \(2540\ \mathrm{s^{-1}}\) となり、雲はわずかに行き過ぎてから、約 2 ミリ秒で中心に戻ります。",
 r"The two-level model with one effective moment \(\mu_B\) is right for rubidium’s strongest transition but leaves out the weaker ones; a real trap needs a second laser to return atoms that fall into the wrong ground state. The six beams are added as if each atom scattered them independently. Forces between the atoms, which set the size of a real cloud, are only imitated by drawing it larger.",
 r"実効的な磁気モーメントを \(\mu_B\) とした 2 準位モデルは、ルビジウムの最も強い遷移には合いますが、弱い遷移は含みません。実際のトラップには、別の基底状態に落ちた原子を戻す 2 本目のレーザーが必要です。6 本の光は、原子がそれぞれを独立に散乱するものとして足しています。実際の雲の大きさを決める原子どうしの力は、雲を大きく描くことで表しているだけです。",
 'Why does the trap push atoms out when the current is reversed?','電流を逆にすると、トラップが原子を外へ押すのはなぜですか？',
 r"Reversing the current reverses the field, so at each point the other excited level comes down toward the laser. That level is driven by the beam pointing outward. The force keeps its size and changes sign: \(\kappa\) becomes negative, while the friction \(\alpha\) stays as it was.",
 r"電流を逆にすると磁場も逆になり、どの点でも、もう一方の励起準位がレーザーに近づきます。その準位を励起するのは外向きの光です。力は大きさを保ったまま向きが変わり、\(\kappa\) が負になります。摩擦 \(\alpha\) は変わりません。",
 [p('I',r'Current \(I\) (A)',r'電流 \(I\)（A）',-2,2,0.1,1.2),p('det',r'Detuning \(\delta/\Gamma\)',r'離調 \(\delta/\Gamma\)',-4,1,0.05,-1.2),p('s',r'Intensity of each beam \(s\)',r'光 1 本の強さ \(s\)',0.1,3,0.1,0.6),p('z',r'Cloud released at \(z\) (cm)',r'雲を放す位置 \(z\)（cm）',-1.2,1.2,0.05,0.75)]),
L('ca-lattice','3. The optical lattice: a crystal of light','3. 光格子：光でできた結晶',
 r"""Send a laser beam back on itself and the two waves make a standing wave, bright and dark at fixed places half a wavelength apart. Far below resonance, light no longer scatters from an atom but gently attracts it to the bright spots. Cross such beams and the atoms find themselves in an egg crate of light.

Try: Switch off the light and wait for the peaks. Then set the depth to 20 and switch it off again.

The atoms here are cold enough to form one matter wave. Although there is on average one atom in each well, no atom belongs to a particular well: each can tunnel to its neighbors, and the wave has the same phase everywhere.

Turn off the light and the wave spreads from every well at once, like light from the slits of a grating. After some milliseconds of free flight the waves reinforce one another only at certain distances, set by \(2\hbar k\), the momentum of two photons. The cloud splits into a sharp central peak and a lattice of side peaks. No swarm of separate particles would do that.

Make the wells deeper and hopping becomes rare, while two atoms in one well repel each other more strongly. Beyond a critical depth the atoms give up the common wave and settle with exactly one in each well. The number in each well is now certain, so its phase is not, and the peaks vanish. This passage from superfluid to Mott insulator was first seen in 2002.""",
 r"""レーザー光を自分自身に折り返すと、2 つの波が定在波を作り、半波長ごとに明るい場所と暗い場所が固定されます。共鳴よりずっと低い振動数の光は、原子にほとんど散乱されず、原子を明るい場所へ穏やかに引き寄せます。こうした光を交差させると、原子は光でできた卵ケースの中に入ります。

試す：光を消してピークが現れるのを待ってください。次に、深さを 20 にしてもう一度消してください。

ここでの原子は、1 つの物質波を作るほど冷えています。平均すると各くぼみに 1 個ずつですが、どの原子も特定のくぼみに属してはいません。隣へトンネルでき、波の位相はどこでも同じです。

光を消すと、回折格子のスリットから出る光のように、波がすべてのくぼみから一斉に広がります。数ミリ秒の自由飛行の後、波が強め合うのは、光子 2 個分の運動量 \(2\hbar k\) で決まる距離だけです。雲は鋭い中央のピークと、格子状に並ぶ側方のピークに分かれます。ばらばらの粒子の群れでは、こうはなりません。

くぼみを深くすると飛び移りはまれになり、同じくぼみに入った 2 個の原子の反発は強くなります。ある深さを超えると、原子は共通の波をあきらめ、各くぼみにちょうど 1 個ずつ落ち着きます。くぼみの中の個数が確定すると位相は定まらなくなり、ピークは消えます。この超流動からモット絶縁体への移り変わりは、2002 年に初めて観測されました。""",
 [('Lattice','格子',r"V=V_0\,(\sin^2kx+\sin^2ky+\sin^2kz)"),
  ('Recoil energy','反跳エネルギー',r"E_r=\frac{\hbar^2k^2}{2m}"),
  ('Side peaks after time t','時間 t の後の側方ピーク',r"x_n=n\,\frac{2\hbar k}{m}\,t"),
  ('Mott transition (6 neighbors)','モット転移（隣は 6 個）',r"U/J=6\,(3+2\sqrt2)\approx35")],
 r"For rubidium at \(\lambda=852\) nm the first side peak moves at \(2\hbar k/m=10.8\) mm/s, so after \(15\) ms it stands \(162\) µm from the center, four hundred times the spacing of the wells. At \(V_0=8E_r\) the ratio is \(U/J=7.9\) and \(88\%\) of the atoms share one wave. The ratio reaches \(35\) at \(V_0=12.7E_r\); the experiment found the change at \(12\) to \(13E_r\).",
 r"\(\lambda=852\) nm の光の中のルビジウムでは、最初の側方ピークが \(2\hbar k/m=10.8\) mm/s で進むので、\(15\) ms 後には中心から \(162\) µm、くぼみの間隔の約 400 倍のところにあります。\(V_0=8E_r\) では \(U/J=7.9\) で、原子の \(88\%\) が 1 つの波を共有します。比が \(35\) に達するのは \(V_0=12.7E_r\) で、実験では \(12\) から \(13E_r\) で変化が見られました。",
 r"The figure shows one layer of nine by nine wells; the experiment had about 65 wells in each direction, so its peaks are sharper. The share of coherent atoms is a mean-field result for one atom a well in three dimensions, and the formulas used for \(U\) and \(J\) are approximations for deep wells, rough below about \(5E_r\). Interactions during the flight and the slow change of density across a real cloud are left out. In a real Mott insulator near the transition, faint broad peaks survive.",
 r"図は 9×9 のくぼみの 1 層です。実験では各方向に約 65 個のくぼみがあったので、ピークはもっと鋭くなります。位相のそろった原子の割合は、3 次元で 1 か所に 1 個の場合の平均場近似の結果で、\(U\) と \(J\) には深いくぼみ用の近似式を使っており、約 \(5E_r\) 以下では粗くなります。飛行中の相互作用と、実際の雲での密度の緩やかな変化は省いています。実際のモット絶縁体では、転移の近くで、ぼんやりした幅の広いピークが残ります。",
 'Why do the peaks disappear although the atoms still sit in a perfectly regular lattice?','原子がまだ完全に規則正しい格子に並んでいるのに、ピークが消えるのはなぜですか？',
 r"The peaks come from waves of different wells adding with a fixed relative phase. With exactly one atom held in each well the relative phase of two wells is undefined, so the interference terms average to zero and the intensities add instead of the amplitudes. Regular positions are not enough.",
 r"ピークは、異なるくぼみから出た波が、決まった位相差で足し合わされて生じます。各くぼみにちょうど 1 個ずつ固定されると、2 つのくぼみの位相差は定まらず、干渉の項は平均で 0 になり、振幅ではなく強度が足されます。位置が規則正しいだけでは足りないのです。",
 [p('s',r'Well depth \(V_0/E_r\)',r'くぼみの深さ \(V_0/E_r\)',2,30,0.5,8),p('t','Time since the light went off (ms)','光を消してからの時間（ms）',0,20,0.5,0)])])
