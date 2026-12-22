# Addition by hand: robot arm kinematics (exec'd by build.py after batch-six.py). All three labs are 3D.
add_expansion('robot-kinematics','Robot arms: kinematics and the Jacobian','ロボットアーム：運動学とヤコビ行列','A robot arm is a chain of rotations. Forward kinematics turns joint angles into the position of the gripper; inverse kinematics runs the other way, and usually has several answers or none. The Jacobian, the matrix of partial derivatives between the two, says how joint speeds become gripper speeds and joint torques become forces, and where it loses rank the arm loses a direction of motion. Every motion planner, from a factory welder to a surgical robot, is built on these three ideas.','ロボットアームは回転の連鎖です。順運動学は関節角をグリッパーの位置に変え、逆運動学はその逆をたどりますが、ふつう答えが複数あるか、まったくありません。両者の間の偏微分の行列であるヤコビ行列は、関節速度がどうグリッパーの速度になり、関節トルクがどう力になるかを教え、その階数が落ちるところで腕は動ける方向を一つ失います。工場の溶接ロボットから手術ロボットまで、あらゆる動作計画はこの三つの考えの上に作られています。','engineering','Trigonometry, vectors and matrices, partial derivatives','三角関数、ベクトルと行列、偏微分','Kevin M. Lynch and Frank C. Park · Modern Robotics: Mechanics, Planning, and Control (Cambridge University Press, 2017)','https://modernrobotics.northwestern.edu/',[
L('arm-ik','1. Reaching a point','1. 点に手を伸ばす',
 r"""This arm has three joints: a base that turns about the vertical, a shoulder and an elbow that tilt in the arm’s own vertical plane. Given the three angles, the gripper’s position follows by trigonometry.

Try: Drag the target, raise it, and flip the elbow.

Going backwards is the interesting direction: the base angle points the arm at the target, and then the elbow must sit where a circle of radius L₂ round the shoulder meets a circle of radius L₃ round the target. Two circles meet twice, once, or not at all, so a point has an elbow-up and an elbow-down solution, or is out of reach.""",
 r"""この腕には三つの関節があります。鉛直軸のまわりに回る基部と、腕自身の鉛直面内で傾く肩と肘です。三つの角が与えられれば、グリッパーの位置は三角法で決まります。

試す：目標をドラッグし、高さを変え、肘を切り替えてください。

面白いのは逆向きです。基部の角で腕を目標に向けたあと、肘は肩を中心とする半径 L₂ の円と目標を中心とする半径 L₃ の円の交点になければなりません。二つの円は二回交わるか、一回接するか、交わらないかなので、一つの点には肘を上げた解と下げた解があるか、または届きません。""",
 [('Base angle','基部の角',r"q_1=\operatorname{atan2}(y,x)"),
  ('Elbow angle','肘の角',r"\cos q_3=\frac{r^2+s^2-L_2^2-L_3^2}{2L_2L_3}"),
  ('Shoulder angle','肩の角',r"\begin{aligned}q_2={}&\operatorname{atan2}(s,r)\\&{}-\operatorname{atan2}(L_3\sin q_3,\ L_2+L_3\cos q_3)\end{aligned}"),
  ("Position in the arm's plane",'腕の面内の位置',r"\begin{aligned}r&=\sqrt{x^2+y^2}\\\ s&=z-D_1\end{aligned}")],
 r'With \(D_1=0.5\), \(L_2=0.6\), \(L_3=0.5\) m and the target at \((0.6,\,0.3,\,0.7)\): \(q_1=\operatorname{atan2}(0.3,0.6)=26.6^\circ\), the shoulder-to-target distance is \(\sqrt{0.45+0.04}=0.7\) m, so \(\cos q_3=(0.49-0.36-0.25)/0.6=-0.2\) and \(q_3=\mp101.5^\circ\). The elbow-up solution has \(q_2=61.0^\circ\).',
 r'\(D_1=0.5\)、\(L_2=0.6\)、\(L_3=0.5\) m、目標 \((0.6,\,0.3,\,0.7)\) のとき、\(q_1=\operatorname{atan2}(0.3,0.6)=26.6^\circ\) で、肩から目標までの距離は \(\sqrt{0.45+0.04}=0.7\) m なので \(\cos q_3=(0.49-0.36-0.25)/0.6=-0.2\)、\(q_3=\mp101.5^\circ\) です。肘を上げた解は \(q_2=61.0^\circ\) です。',
 r'The arm is idealized: joints have no limits and links have no thickness, so some solutions shown would collide with the base or the floor on a real machine. Industrial arms add three wrist joints to set the gripper’s orientation as well as its position; this arm positions the gripper only.',
 r'腕は理想化してあり、関節に可動範囲の制限はなく、リンクに太さもないので、表示される解のなかには実際の機械なら基部や床にぶつかるものもあります。産業用の腕は手首にさらに三つの関節を加えてグリッパーの位置だけでなく向きも決めますが、この腕は位置だけを決めます。',
 'Why does the base angle not depend on the shoulder or elbow?','なぜ基部の角は肩や肘の角によらないのですか？',
 r'Because the shoulder and elbow only move the gripper within the vertical plane that the base angle chooses. Whatever they do, the gripper stays in that plane, so the plane must contain the target, which fixes \(q_1=\operatorname{atan2}(y,x)\) (or the opposite direction, reaching over backwards).',
 r'肩と肘は、基部の角が選んだ鉛直面の中でしかグリッパーを動かさないからです。何をしてもグリッパーはその面にとどまるので、面が目標を含む必要があり、\(q_1=\operatorname{atan2}(y,x)\)（または後ろ向きに手を回す逆の方向）に決まります。',
 [p('x','Target x (m)','目標の x（m）',-1.1,1.1,0.01,0.6),p('y','Target y (m)','目標の y（m）',-1.1,1.1,0.01,0.3),p('z','Target height z (m)','目標の高さ z（m）',-0.3,1.6,0.01,0.7),c('elbow','Elbow','肘',0,1,1,0,[['Up','上'],['Down','下']]),c('frames','Joint frames','関節の座標系',0,1,1,0,[['Hidden','非表示'],['Shown','表示']])]),
L('manipulability','2. The Jacobian and its ellipsoid','2. ヤコビ行列とその楕円体',
 r"""Move the joints a little and the gripper moves a little: the Jacobian \(J\) is the matrix that turns joint speeds into gripper velocity. Feed it every joint-speed vector of length one and the gripper velocities fill an ellipsoid whose axes are the singular vectors of \(J\) and whose semi-axes are its singular values.

Try: Move the joints and watch the ellipsoid change, then look for a pose where it flattens to a disc.

The same matrix, transposed, turns gripper forces into joint torques, so the force ellipsoid has the same axes with reciprocal lengths. Where \(\det J=0\) the ellipsoid flattens to a disc: the arm is singular and cannot move along the missing axis.""",
 r"""関節を少し動かすとグリッパーも少し動きます。ヤコビ行列 \(J\) は関節速度をグリッパーの速度に変える行列です。長さ 1 のあらゆる関節速度ベクトルを入れると、グリッパーの速度は楕円体を埋め、その軸は \(J\) の特異ベクトル、半軸の長さは特異値です。

試す：関節を動かして楕円体の変化を見て、楕円体が円板につぶれる姿勢を探してください。

同じ行列を転置するとグリッパーの力が関節トルクになるので、力の楕円体は同じ軸をもち、長さは逆数になります。\(\det J=0\) では楕円体は円板につぶれます。腕は特異配置にあり、失われた軸の方向には動けません。""",
 [('Gripper velocity','グリッパーの速度',r"\dot{\mathbf p}=J(\mathbf q)\,\dot{\mathbf q}"),
  ('Joint torques','関節トルク',r"\boldsymbol\tau=J^{\mathsf T}\mathbf F"),
  ('Determinant','行列式',r"\det J=-L_2L_3\,r\sin q_3"),
  ('Reach','水平の届く距離',r"r=L_2\cos q_2+L_3\cos(q_2+q_3)")],
 r'At \(q_1=30^\circ\), \(q_2=50^\circ\), \(q_3=-80^\circ\) the gripper is \(r=0.6\cos50^\circ+0.5\cos30^\circ=0.819\) m from the base axis and \(\det J=-0.6\times0.5\times0.819\times\sin(-80^\circ)=0.242\). The singular values are 0.929, 0.819 and 0.318 m/s per rad/s, so the slowest direction needs three times the joint speed of the fastest. The middle one equals \(r\): turning the base moves the gripper sideways at \(r\dot q_1\).',
 r'\(q_1=30^\circ\)、\(q_2=50^\circ\)、\(q_3=-80^\circ\) のとき、グリッパーは基部の軸から \(r=0.6\cos50^\circ+0.5\cos30^\circ=0.819\) m の位置にあり、\(\det J=-0.6\times0.5\times0.819\times\sin(-80^\circ)=0.242\) です。特異値は 0.929、0.819、0.318 m/s / rad/s で、最も遅い方向は最も速い方向の三倍の関節速度を必要とします。真ん中の値は \(r\) に等しく、基部を回すとグリッパーは \(r\dot q_1\) で横に動きます。'
 ,r'Joint speeds are measured in rad/s with equal weight, which is a choice: a long, slow shoulder and a quick elbow would deserve different weights, and the ellipsoid’s shape depends on that choice. The force ellipsoid is drawn at a smaller scale and clipped where it would grow without bound at a singularity.',
 r'関節速度は rad/s で測り、すべて同じ重みとしていますが、これは一つの選択です。長くて遅い肩と速い肘には異なる重みがふさわしく、楕円体の形はその選び方に依存します。力の楕円体は小さな縮尺で描き、特異配置で際限なく大きくなるところは切っています。',
 'Why is a fully stretched arm singular?','なぜ伸びきった腕は特異なのですか？',
 r'With the elbow straight, shoulder and elbow rotation both move the gripper at right angles to the arm, and nothing moves it along the arm: the two columns of \(J\) for those joints become parallel. The arm can still push hard outward, with no torque at all, which is why you lock your elbow to hold something heavy at arm’s length.',
 r'肘がまっすぐだと、肩の回転も肘の回転もグリッパーを腕と直角な方向に動かすだけで、腕に沿って動かすものがなくなります。その二つの関節に対する \(J\) の列が平行になるのです。それでも腕は外向きにトルクなしで強く押せます。重いものを腕を伸ばして持つときに肘を固めるのはそのためです。',
 [p('q1','Base q₁ (°)','基部 q₁（°）',-180,180,1,30),p('q2','Shoulder q₂ (°)','肩 q₂（°）',-30,150,1,50),p('q3','Elbow q₃ (°)','肘 q₃（°）',-170,170,1,-80),c('ell','Ellipsoid','楕円体',0,1,1,0,[['Velocity','速度'],['Force','力']])]),
L('arm-trajectory','3. Straight lines are hard','3. まっすぐ動くのは難しい',
 r"""To move the gripper from A to B there are two natural plans. Interpolate the joint angles and every joint turns smoothly, but the gripper swings along a curve. Interpolate the gripper’s position and it travels a straight line, but the joints must follow whatever inverse kinematics demands at each instant, and near a singularity that can be a burst of speed. Both plans here start and stop at rest with the same cubic time scaling.

Try: Pick a move and watch the joint speeds.""",
 r"""グリッパーを A から B へ動かすには二つの自然な計画があります。関節角を補間すると、どの関節も滑らかに回りますが、グリッパーは曲線を描きます。グリッパーの位置を補間すると直線上を進みますが、関節は各瞬間に逆運動学が要求するとおりに動かなければならず、特異配置の近くではそれが急な速度になることがあります。ここでは二つの計画とも静止から始まり静止で終わり、同じ三次の時間スケーリングを使います。

試す：動作を選び、関節速度を見てください。""",
 [('Time scaling','時間スケーリング',r"s(t)=3t^2-2t^3"),
  ('Joint interpolation','関節角の補間',r"\mathbf q_{\rm joint}(t)=\mathbf q_A+s(t)\,(\mathbf q_B-\mathbf q_A)"),
  ('Straight-line motion','直線の動き',r"\mathbf q_{\rm line}(t)=\operatorname{IK}\big(\mathbf p_A+s(t)\,(\mathbf p_B-\mathbf p_A)\big)"),
  ('Joint speeds','関節速度',r"\dot{\mathbf q}=J^{-1}\dot{\mathbf p}")],
 r'On the move over the top, which passes 0.12 m from the base axis, the straight-line plan needs a peak joint speed of 13.7 rad per unit time against 4.1 for the joint-space plan, because the base must swing through about \(155^\circ\) while the gripper crosses the axis. The joint plan pays in distance instead: its gripper travels 1.53 m against the straight line’s 1.10 m.',
 r'上を越える動作は基部の軸から 0.12 m のところを通り、直線の計画は関節空間の計画の 4.1 に対して最大 13.7 rad / 単位時間の関節速度を必要とします。グリッパーが軸を横切る間に基部がおよそ \(155^\circ\) 回らなければならないからです。関節の計画は代わりに距離で払います。そのグリッパーは直線の 1.10 m に対して 1.53 m 進みます。',
 r'Time is in units of the whole move, so speeds are per move duration; multiply by the reciprocal of the real duration for rad/s. Real controllers also limit each joint’s speed and acceleration and would slow the straight-line move down near the axis rather than follow it at any cost.',
 r'時間は動作全体を単位としているので、速度は動作時間あたりの値です。rad/s にするには実際の動作時間の逆数をかけます。実際の制御器は各関節の速度と加速度も制限し、軸の近くでは何が何でも直線をたどるのではなく、動作を遅くします。',
 'Why does the joint-space plan never have this problem?','なぜ関節空間の計画にはこの問題が起きないのですか？',
 r'Because its joint speeds are fixed in advance: \(\dot{\mathbf q}=\dot s(t)\,(\mathbf q_B-\mathbf q_A)\), at most \(1.5\,|\mathbf q_B-\mathbf q_A|\) per unit time, whatever the Jacobian is doing. The price is that the gripper’s path is whatever those angles produce, which may sweep wide or pass close to obstacles.',
 r'関節速度があらかじめ決まっているからです。\(\dot{\mathbf q}=\dot s(t)\,(\mathbf q_B-\mathbf q_A)\) で、ヤコビ行列がどうであれ単位時間あたり最大 \(1.5\,|\mathbf q_B-\mathbf q_A|\) です。その代わり、グリッパーの経路はそれらの角が生み出すとおりになり、大きく膨らんだり障害物の近くを通ったりすることがあります。',
 [c('path','Move','動作',0,2,1,1,[['Across the front','前を横切る'],['Over the top','上を越える'],['Reach up','上へ伸ばす']]),c('mode','Arm follows','腕が従う計画',0,1,1,1,[['Joint-space plan','関節空間の計画'],['Straight line','直線']])])])
