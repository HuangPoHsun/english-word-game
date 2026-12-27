/* ════════════════════════════════════════════
   levels.js — 題庫（國小400 + 國中159 + 高中150 + 多益75/72）
   ════════════════════════════════════════════ */

const Levels = (() => {

  // 快速建立題目物件（只保留單字和中文，多餘音標參數自動忽略）
  function mk(word, tl) {
    return { word, translation: tl };
  }

  // ══════════════════════════════════════════
  // 國小單字：短母音（150 題）
  // 干擾原則：/æ/↔/ɛ/↔/ɪ/↔/ɒ/↔/ʌ/
  // ══════════════════════════════════════════
  const elementary = [
    // 人物職業
    mk('teacher','老師'), mk('student','學生'), mk('doctor','醫生'),
    mk('nurse','護理師'), mk('driver','司機'), mk('farmer','農夫'), mk('cook','廚師'),
    // 身體部位
    mk('head','頭'), mk('hair','頭髮'), mk('eye','眼睛'), mk('nose','鼻子'),
    mk('mouth','嘴巴'), mk('ear','耳朵'), mk('hand','手'), mk('leg','腿'), mk('foot','腳'),
    // 服裝
    mk('hat','帽子'), mk('glasses','眼鏡'), mk('shirt','襯衫'), mk('shorts','短褲'),
    mk('pants','長褲'), mk('skirt','裙子'), mk('dress','洋裝'),
    mk('socks','襪子'), mk('shoes','鞋子'), mk('boots','靴子'),
    // 動物
    mk('bear','熊'), mk('dog','狗'), mk('cat','貓'), mk('bird','鳥'),
    mk('rabbit','兔子'), mk('frog','青蛙'), mk('fish','魚'), mk('chicken','雞'),
    mk('turtle','烏龜'), mk('lion','獅子'), mk('tiger','老虎'), mk('monkey','猴子'),
    mk('giraffe','長頸鹿'), mk('fox','狐狸'), mk('zebra','斑馬'),
    mk('pig','豬'), mk('elephant','大象'),
    // 物品
    mk('pen','筆'), mk('pencil','鉛筆'), mk('eraser','橡皮擦'), mk('ruler','尺'),
    mk('book','書'), mk('bag','袋子'), mk('desk','桌子'), mk('chair','椅子'),
    mk('door','門'), mk('window','窗戶'), mk('sofa','沙發'), mk('bed','床'),
    mk('lamp','燈'), mk('clock','時鐘'), mk('cup','杯子'),
    mk('ball','球'), mk('kite','風箏'), mk('robot','機器人'), mk('map','地圖'), mk('box','箱子'),
    // 天氣自然
    mk('sun','太陽'), mk('cloud','雲'), mk('wind','風'), mk('rain','雨'),
    mk('snow','雪'), mk('flower','花'), mk('tree','樹'), mk('grass','草'), mk('river','河'),
    // 交通
    mk('bike','腳踏車'), mk('car','汽車'), mk('bus','公車'),
    mk('train','火車'), mk('taxi','計程車'),
    // 食物飲料
    mk('breakfast','早餐'), mk('lunch','午餐'), mk('dinner','晚餐'),
    mk('cookie','餅乾'), mk('candy','糖果'), mk('hamburger','漢堡'),
    mk('pizza','比薩'), mk('bread','麵包'), mk('cake','蛋糕'),
    mk('rice','飯'), mk('noodles','麵'), mk('egg','蛋'),
    mk('milk','牛奶'), mk('juice','果汁'), mk('water','水'), mk('tea','茶'),
    mk('apple','蘋果'), mk('banana','香蕉'), mk('grape','葡萄'), mk('peach','桃子'),
    mk('ice cream','冰淇淋'), mk('salad','沙拉'),
    // 地方
    mk('home','家'), mk('school','學校'), mk('park','公園'), mk('zoo','動物園'),
    mk('kitchen','廚房'), mk('bedroom','臥室'), mk('garden','花園'), mk('store','商店'),
    // 顏色
    mk('black','黑色'), mk('white','白色'), mk('red','紅色'), mk('orange','橘色'),
    mk('yellow','黃色'), mk('green','綠色'), mk('blue','藍色'),
    mk('purple','紫色'), mk('pink','粉紅色'), mk('brown','咖啡色'), mk('gray','灰色'),
    // 動詞
    mk('run','跑'), mk('walk','走路'), mk('swim','游泳'), mk('jump','跳'),
    mk('dance','跳舞'), mk('sing','唱歌'), mk('write','寫'), mk('read','閱讀'),
    mk('eat','吃'), mk('drink','喝'), mk('smile','微笑'), mk('cry','哭'),
    mk('draw','畫圖'), mk('look','看'), mk('listen','聽'),
    mk('hold','拿'), mk('put','放'), mk('sit','坐'), mk('stand','站'),
    // 形容詞
    mk('big','大的'), mk('small','小的'), mk('tall','高的'), mk('short','矮的'),
    mk('long','長的'), mk('fast','快的'), mk('slow','慢的'),
    mk('happy','開心的'), mk('sad','傷心的'), mk('angry','生氣的'),
    mk('hot','熱的'), mk('cold','冷的'), mk('clean','乾淨的'), mk('dirty','髒的'),
    mk('hungry','餓的'), mk('tired','累的'), mk('sick','生病的'),
    // 家人
    mk('father','爸爸'), mk('mother','媽媽'), mk('brother','兄弟'), mk('sister','姊妹'),
    mk('grandpa','爺爺'), mk('grandma','奶奶'), mk('baby','寶寶'), mk('friend','朋友'),
    mk('boy','男孩'), mk('girl','女孩'), mk('man','男人'), mk('woman','女人'),
    // 數字
    mk('one','一'), mk('two','二'), mk('three','三'), mk('four','四'), mk('five','五'),
    mk('six','六'), mk('seven','七'), mk('eight','八'), mk('nine','九'), mk('ten','十'),
    mk('eleven','十一'), mk('twelve','十二'), mk('twenty','二十'), mk('hundred','一百'),
    // 時間
    mk('today','今天'), mk('tomorrow','明天'), mk('yesterday','昨天'),
    mk('morning','早上'), mk('afternoon','下午'), mk('evening','傍晚'), mk('night','夜晚'),
    mk('monday','星期一'), mk('tuesday','星期二'), mk('wednesday','星期三'),
    mk('thursday','星期四'), mk('friday','星期五'), mk('saturday','星期六'), mk('sunday','星期日'),
    mk('january','一月'), mk('february','二月'), mk('march','三月'), mk('april','四月'),
    mk('may','五月'), mk('june','六月'), mk('july','七月'), mk('august','八月'),
    mk('september','九月'), mk('october','十月'), mk('november','十一月'), mk('december','十二月'),
    mk('spring','春天'), mk('summer','夏天'), mk('fall','秋天'), mk('winter','冬天'),
    mk('birthday','生日'), mk('holiday','假日'), mk('weekend','週末'),
    // 學校科目
    mk('english','英文'), mk('math','數學'), mk('music','音樂'), mk('art','美術'),
    mk('science','科學'), mk('history','歷史'), mk('class','班級'), mk('homework','功課'),
    mk('question','問題'), mk('answer','答案'), mk('test','考試'), mk('library','圖書館'),
    mk('classroom','教室'), mk('playground','操場'),
    // 運動
    mk('baseball','棒球'), mk('basketball','籃球'), mk('soccer','足球'), mk('tennis','網球'),
    mk('badminton','羽球'), mk('table tennis','桌球'), mk('game','遊戲'), mk('team','隊伍'),
    mk('win','贏'), mk('lose','輸'), mk('kick','踢'), mk('throw','丟'), mk('catch','接'),
    // 更多動物
    mk('horse','馬'), mk('cow','牛'), mk('sheep','羊'), mk('goat','山羊'), mk('duck','鴨子'),
    mk('mouse','老鼠'), mk('snake','蛇'), mk('bee','蜜蜂'), mk('ant','螞蟻'),
    mk('butterfly','蝴蝶'), mk('spider','蜘蛛'), mk('whale','鯨魚'), mk('shark','鯊魚'),
    mk('penguin','企鵝'), mk('panda','貓熊'), mk('koala','無尾熊'), mk('kangaroo','袋鼠'),
    mk('owl','貓頭鷹'), mk('bat','蝙蝠'), mk('crab','螃蟹'), mk('shrimp','蝦子'),
    // 更多食物
    mk('orange juice','柳橙汁'), mk('strawberry','草莓'), mk('watermelon','西瓜'),
    mk('pineapple','鳳梨'), mk('lemon','檸檬'), mk('mango','芒果'), mk('pear','梨子'),
    mk('tomato','番茄'), mk('potato','馬鈴薯'), mk('carrot','紅蘿蔔'), mk('corn','玉米'),
    mk('soup','湯'), mk('sandwich','三明治'), mk('cheese','起司'), mk('butter','奶油'),
    mk('sugar','糖'), mk('salt','鹽'), mk('chocolate','巧克力'), mk('popcorn','爆米花'),
    mk('dumpling','水餃'), mk('beef','牛肉'), mk('pork','豬肉'), mk('fish ball','魚丸'),
    mk('coffee','咖啡'), mk('soda','汽水'),
    // 身體補充
    mk('face','臉'), mk('tooth','牙齒'), mk('arm','手臂'), mk('finger','手指'),
    mk('knee','膝蓋'), mk('neck','脖子'), mk('shoulder','肩膀'), mk('back','背'),
    mk('stomach','肚子'), mk('heart','心臟'),
    // 服裝補充
    mk('coat','外套'), mk('jacket','夾克'), mk('sweater','毛衣'), mk('gloves','手套'),
    mk('scarf','圍巾'), mk('belt','皮帶'), mk('watch','手錶'),     // 家與物品
    mk('living room','客廳'), mk('bathroom','浴室'), mk('table','桌子'), mk('key','鑰匙'),
    mk('phone','電話'), mk('computer','電腦'), mk('television','電視'), mk('camera','相機'),
    mk('umbrella','雨傘'), mk('towel','毛巾'), mk('soap','肥皂'), mk('mirror','鏡子'),
    mk('picture','圖片'), mk('toy','玩具'), mk('doll','娃娃'), mk('card','卡片'),
    mk('gift','禮物'), mk('money','錢'), mk('letter','信'), mk('paper','紙'),
    // 自然補充
    mk('sky','天空'), mk('moon','月亮'), mk('star','星星'), mk('earth','地球'),
    mk('sea','海'), mk('beach','海灘'), mk('mountain','山'), mk('forest','森林'),
    mk('lake','湖'), mk('island','島'), mk('rainbow','彩虹'), mk('fire','火'),
    mk('ice','冰'), mk('rock','石頭'), mk('sand','沙子'),
    // 地方補充
    mk('hospital','醫院'), mk('bank','銀行'), mk('market','市場'), mk('restaurant','餐廳'),
    mk('movie theater','電影院'), mk('station','車站'), mk('airport','機場'),
    mk('farm','農場'), mk('city','城市'), mk('town','城鎮'), mk('street','街道'),
    mk('bridge','橋'), mk('building','大樓'),
    // 交通補充
    mk('airplane','飛機'), mk('boat','船'), mk('ship','大船'), mk('motorcycle','機車'),
    mk('truck','卡車'), mk('helicopter','直升機'),
    // 動詞補充
    mk('go','去'), mk('come','來'), mk('play','玩'), mk('sleep','睡覺'), mk('wake','醒來'),
    mk('open','打開'), mk('close','關閉'), mk('buy','買'), mk('sell','賣'),
    mk('make','做'), mk('wash','洗'), mk('help','幫忙'), mk('love','愛'), mk('like','喜歡'), mk('want','想要'),
    mk('need','需要'), mk('see','看見'), mk('hear','聽見'), mk('talk','說話'),
    mk('say','說'), mk('ask','問'), mk('teach','教'), mk('learn','學習'),
    mk('study','讀書'), mk('work','工作'), mk('drive','開車'), mk('fly','飛'),
    mk('climb','爬'), mk('push','推'), mk('pull','拉'),
    mk('stop','停'), mk('wait','等'), mk('start','開始'), mk('finish','完成'),
    // 形容詞補充
    mk('good','好的'), mk('bad','壞的'), mk('new','新的'), mk('old','舊的'),
    mk('young','年輕的'), mk('strong','強壯的'), mk('weak','弱的'), mk('easy','簡單的'),
    mk('hard','困難的'), mk('funny','好笑的'), mk('cute','可愛的'), mk('pretty','漂亮的'),
    mk('beautiful','美麗的'), mk('quiet','安靜的'), mk('loud','大聲的'), mk('busy','忙的'),
    mk('free','有空的'), mk('ready','準備好的'), mk('sorry','抱歉的'), mk('thank','謝謝'),
    mk('please','請'), mk('hello','你好'), mk('goodbye','再見'), mk('yes','是的'), mk('no','不是'),
  ].map(q => ({ ...q, level: 'elementary' }));

  // ══════════════════════════════════════════
  // 國中單字：長母音（150 題）
  // ══════════════════════════════════════════
  const middle = [
    // 身體（進階）
    mk('shoulder','肩膀'), mk('finger','手指'), mk('tooth','牙齒'),
    mk('stomach','胃'), mk('neck','脖子'), mk('knee','膝蓋'), mk('arm','手臂'),
    // 動作（進階）
    mk('hear','聽見'), mk('smell','聞'), mk('touch','觸碰'),
    mk('think','思考'), mk('brush','刷'), mk('pick','挑選'), mk('point','指出'),
    mk('talk','談話'), mk('tell','告訴'), mk('share','分享'),
    // 時間
    mk('morning','早晨'), mk('afternoon','下午'), mk('evening','傍晚'),
    mk('yesterday','昨天'), mk('tomorrow','明天'), mk('tonight','今晚'),
    mk('birthday','生日'), mk('holiday','節日'), mk('weekend','週末'),
    mk('spring','春天'), mk('summer','夏天'), mk('autumn','秋天'), mk('winter','冬天'),
    mk('minute','分鐘'), mk('hour','小時'),
    // 家庭用品
    mk('telephone','電話'), mk('fan','電風扇'), mk('refrigerator','冰箱'),
    mk('wall','牆壁'), mk('towel','毛巾'), mk('piano','鋼琴'),
    mk('radio','收音機'), mk('television','電視'), mk('computer','電腦'),
    mk('restroom','廁所'), mk('living room','客廳'), mk('bathroom','浴室'),
    mk('dining room','飯廳'),
    // 食物（進階）
    mk('pork','豬肉'), mk('beef','牛肉'), mk('steak','牛排'),
    mk('sugar','糖'), mk('cheese','起士'), mk('salt','鹽巴'),
    mk('snack','點心'), mk('chocolate','巧克力'), mk('butter','奶油'),
    mk('tomato','番茄'), mk('pineapple','鳳梨'), mk('strawberry','草莓'),
    mk('watermelon','西瓜'), mk('mango','芒果'), mk('guava','芭樂'),
    mk('kiwi','奇異果'), mk('papaya','木瓜'), mk('lemon','檸檬'),
    mk('soup','湯'), mk('spoon','湯匙'), mk('fork','叉子'), mk('knife','刀'), mk('bowl','碗'),
    // 學校（進階）
    mk('classroom','教室'), mk('playground','操場'),
    mk('blackboard','黑板'), mk('chalk','粉筆'), mk('notebook','筆記本'),
    mk('homework','家庭作業'), mk('test','測驗'), mk('dictionary','字典'),
    mk('scissors','剪刀'), mk('glue','膠水'),
    // 人物描述
    mk('pretty','漂亮的'), mk('handsome','英俊的'), mk('strong','強壯的'),
    mk('healthy','健康的'), mk('friendly','友善的'), mk('polite','有禮貌的'),
    mk('shy','害羞的'), mk('lazy','懶惰的'), mk('smart','聰明的'),
    mk('careful','小心的'), mk('honest','誠實的'), mk('brave','勇敢的'),
    mk('curious','好奇的'),
    // 運動嗜好
    mk('soccer','足球'), mk('basketball','籃球'), mk('baseball','棒球'),
    mk('tennis','網球'), mk('volleyball','排球'), mk('badminton','羽毛球'),
    mk('game','遊戲'), mk('toy','玩具'), mk('ticket','票'), mk('comic','漫畫'),
    mk('music','音樂'), mk('movie','電影'), mk('hobby','嗜好'),
    // 職業
    mk('waiter','服務生'), mk('waitress','女服務生'), mk('fisherman','漁夫'),
    mk('businessman','商人'), mk('fireman','消防員'), mk('soldier','軍人'),
    mk('singer','歌手'), mk('worker','工人'), mk('writer','作家'), mk('leader','領導人'),
    // 節慶
    mk('costume','服裝'), mk('pumpkin','南瓜'), mk('ghost','鬼'),
    mk('mask','面具'), mk('present','禮物'), mk('reindeer','馴鹿'),
    mk('firecracker','鞭炮'), mk('dragon boat','龍舟'), mk('moon cake','月餅'),
    // 地方（進階）
    mk('library','圖書館'), mk('bookstore','書店'), mk('museum','博物館'),
    mk('restaurant','餐廳'), mk('hospital','醫院'), mk('office','辦公室'),
    mk('factory','工廠'), mk('church','教堂'), mk('hotel','飯店'),
    mk('bakery','麵包店'), mk('market','市場'), mk('bank','銀行'),
    mk('post office','郵局'),
    // 自然（進階）
    mk('beach','海灘'), mk('mountain','山'), mk('sea','海洋'),
    mk('island','島'), mk('lake','湖'), mk('rainbow','彩虹'),
    mk('typhoon','颱風'), mk('umbrella','雨傘'), mk('star','星星'),
    // 交通（進階）
    mk('airplane','飛機'), mk('ship','船'), mk('truck','卡車'),
    mk('motorcycle','摩托車'), mk('bridge','橋'), mk('station','車站'),
    mk('airport','機場'),
    // 家庭（進階）
    mk('grandfather','爺爺'), mk('grandmother','奶奶'),
    mk('husband','丈夫'), mk('wife','妻子'), mk('uncle','叔叔'), mk('aunt','阿姨'),
    mk('cousin','表兄弟姊妹'),
  ].map(q => ({ ...q, level: 'middle' }));

  // ══════════════════════════════════════════
  // 高中單字：雙母音 + 子音叢集（150 題）
  // ══════════════════════════════════════════
  const high = [
    // /aʊ/ ou × 20
    mk('cloud',  '雲',    '[klaʊd]',  'cl__d',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('hound',  '獵犬',  '[haʊnd]',  'h__nd',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('mouth',  '嘴巴',  '[maʊθ]',   'm__th',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('house',  '房子',  '[haʊs]',   'h__se',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('count',  '數數',  '[kaʊnt]',  'c__nt',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('sound',  '聲音',  '[saʊnd]',  's__nd',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('ground', '地面',  '[graʊnd]', 'gr__nd', 'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('shout',  '大喊',  '[ʃaʊt]',   'sh__t',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('about',  '關於',  '[əˈbaʊt]', '_b__t',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('bounce', '彈跳',  '[baʊns]',  'b__nce', 'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('couch',  '沙發',  '[kaʊtʃ]',  'c__ch',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('loud',   '大聲',  '[laʊd]',   'l__d',   'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('mound',  '土堆',  '[maʊnd]',  'm__nd',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('out',    '外面',  '[aʊt]',    '__t',    'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('round',  '圓形',  '[raʊnd]',  'r__nd',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('scout',  '偵察',  '[skaʊt]',  'sc__t',  'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('south',  '南方',  '[saʊθ]',   's__th',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('sprout', '芽',    '[spraʊt]', 'spr__t', 'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),
    mk('trout',  '鱒魚',  '[traʊt]',  'tr__t',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('pout',   '噘嘴',  '[paʊt]',   'p__t',   'ou','/aʊ/','oi','/ɔɪ/','ea','/iː/'),

    // /aʊ/ ow × 15
    mk('brown',  '棕色',  '[braʊn]',  'br_wn', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('crown',  '皇冠',  '[kraʊn]',  'cr_wn', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('town',   '城鎮',  '[taʊn]',   't_wn',  'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('down',   '向下',  '[daʊn]',   'd_wn',  'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('cow',    '牛',    '[kaʊ]',    'c_w',   'o','/aʊ/','a','/eɪ/','ee','/iː/'),
    mk('owl',    '貓頭鷹','[aʊl]',    '_wl',   'o','/aʊ/','ee','/iː/','oi','/ɔɪ/'),
    mk('drown',  '溺水',  '[draʊn]',  'dr_wn', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('frown',  '皺眉',  '[fraʊn]',  'fr_wn', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('gown',   '禮服',  '[gaʊn]',   'g_wn',  'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('howl',   '嚎叫',  '[haʊl]',   'h_wl',  'o','/aʊ/','a','/eɪ/','ee','/iː/'),
    mk('now',    '現在',  '[naʊ]',    'n_w',   'o','/aʊ/','a','/eɪ/','ee','/iː/'),
    mk('prowl',  '潛行',  '[praʊl]',  'pr_wl', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('vowel',  '母音',  '[vaʊəl]',  'v_wel', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('crowd',  '人群',  '[kraʊd]',  'cr_wd', 'o','/aʊ/','a','/eɪ/','i','/aɪ/'),
    mk('power',  '力量',  '[paʊər]',  'p_wer', 'o','/aʊ/','a','/eɪ/','ee','/iː/'),

    // /ɔɪ/ oi × 15
    mk('oil',    '油',    '[ɔɪl]',    '__l',   'oi','/ɔɪ/','ou','/aʊ/','oo','/uː/'),
    mk('coin',   '硬幣',  '[kɔɪn]',   'c__n',  'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('boil',   '煮沸',  '[bɔɪl]',   'b__l',  'oi','/ɔɪ/','ou','/aʊ/','oa','/oʊ/'),
    mk('voice',  '聲音',  '[vɔɪs]',   'v__ce', 'oi','/ɔɪ/','ou','/aʊ/','ea','/iː/'),
    mk('noise',  '噪音',  '[nɔɪz]',   'n__se', 'oi','/ɔɪ/','ou','/aʊ/','oo','/uː/'),
    mk('point',  '重點',  '[pɔɪnt]',  'p__nt', 'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('choice', '選擇',  '[tʃɔɪs]',  'ch__ce','oi','/ɔɪ/','ou','/aʊ/','ea','/iː/'),
    mk('join',   '加入',  '[dʒɔɪn]',  'j__n',  'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('soil',   '土壤',  '[sɔɪl]',   's__l',  'oi','/ɔɪ/','ou','/aʊ/','oa','/oʊ/'),
    mk('foil',   '鋁箔',  '[fɔɪl]',   'f__l',  'oi','/ɔɪ/','ou','/aʊ/','oa','/oʊ/'),
    mk('coil',   '線圈',  '[kɔɪl]',   'c__l',  'oi','/ɔɪ/','ou','/aʊ/','oa','/oʊ/'),
    mk('spoil',  '破壞',  '[spɔɪl]',  'sp__l', 'oi','/ɔɪ/','ou','/aʊ/','ea','/iː/'),
    mk('moist',  '潮濕',  '[mɔɪst]',  'm__st', 'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('hoist',  '吊起',  '[hɔɪst]',  'h__st', 'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),
    mk('joint',  '關節',  '[dʒɔɪnt]', 'j__nt', 'oi','/ɔɪ/','ou','/aʊ/','ee','/iː/'),

    // /ɔɪ/ oy × 10
    mk('boy',    '男孩',  '[bɔɪ]',    'b__',   'oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('toy',    '玩具',  '[tɔɪ]',    't__',   'oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('enjoy',  '享受',  '[ɪnˈdʒɔɪ]','enj__', 'oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('annoy',  '惱怒',  '[əˈnɔɪ]',  'ann__', 'oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('royal',  '皇室',  '[ˈrɔɪəl]', 'r_yal', 'o','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('loyal',  '忠誠',  '[ˈlɔɪəl]', 'l_yal', 'o','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('deploy', '部署',  '[dɪˈplɔɪ]','depl__','oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('destroy','毀壞',  '[dɪˈstrɔɪ]','destr__','oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('employ', '僱用',  '[ɪmˈplɔɪ]','empl__','oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),
    mk('convoy', '護衛隊','[ˈkɒnvɔɪ]','conv__','oy','/ɔɪ/','ou','/aʊ/','ow','/oʊ/'),

    // 子音叢集 bl/br/cl/cr × 20
    mk('black',  '黑色',  '[blæk]',   '_lack', 'b','/bl/','f','/fl/','s','/sl/'),
    mk('blade',  '刀片',  '[bleɪd]',  '_lade', 'b','/bl/','f','/fl/','g','/gl/'),
    mk('blend',  '混合',  '[blɛnd]',  '_lend', 'b','/bl/','f','/fl/','s','/sl/'),
    mk('blind',  '盲的',  '[blaɪnd]', '_lind', 'b','/bl/','f','/fl/','g','/gl/'),
    mk('blood',  '血',    '[blʌd]',   '_lood', 'b','/bl/','f','/fl/','s','/sl/'),
    mk('brave',  '勇敢',  '[breɪv]',  '_rave', 'b','/br/','g','/gr/','d','/dr/'),
    mk('branch', '樹枝',  '[bræntʃ]', '_ranch','b','/br/','g','/gr/','t','/tr/'),
    mk('bright', '明亮',  '[braɪt]',  '_right','b','/br/','f','/fr/','g','/gr/'),
    mk('bring',  '帶來',  '[brɪŋ]',   '_ring', 'b','/br/','d','/dr/','g','/gr/'),
    mk('brush',  '刷',    '[brʌʃ]',   '_rush', 'b','/br/','g','/gr/','c','/cr/'),
    mk('clamp',  '夾具',  '[klæmp]',  '_lamp', 'c','/kl/','f','/fl/','s','/sl/'),
    mk('cliff',  '懸崖',  '[klɪf]',   '_liff', 'c','/kl/','b','/bl/','g','/gl/'),
    mk('climb',  '攀爬',  '[klaɪm]',  '_limb', 'c','/kl/','b','/bl/','s','/sl/'),
    mk('clock',  '時鐘',  '[klɒk]',   '_lock', 'c','/kl/','b','/bl/','f','/fl/'),
    mk('clown',  '小丑',  '[klaʊn]',  '_lown', 'c','/kl/','b','/bl/','f','/fl/'),
    mk('crack',  '裂縫',  '[kræk]',   '_rack', 'c','/kr/','t','/tr/','b','/br/'),
    mk('crane',  '起重機','[kreɪn]',  '_rane', 'c','/kr/','t','/tr/','b','/br/'),
    mk('cream',  '奶油',  '[kriːm]',  '_ream', 'c','/kr/','d','/dr/','b','/br/'),
    mk('crisp',  '脆的',  '[krɪsp]',  '_risp', 'c','/kr/','g','/gr/','d','/dr/'),
    mk('cross',  '十字',  '[krɒs]',   '_ross', 'c','/kr/','g','/gr/','b','/br/'),

    // 子音叢集 dr/fl/fr/gl/gr × 20
    mk('draft',  '草稿',  '[dræft]',  '_raft', 'd','/dr/','g','/gr/','b','/br/'),
    mk('drain',  '排水',  '[dreɪn]',  '_rain', 'd','/dr/','t','/tr/','b','/br/'),
    mk('dream',  '夢想',  '[driːm]',  '_ream', 'd','/dr/','c','/kr/','b','/br/'),
    mk('drill',  '鑽孔',  '[drɪl]',   '_rill', 'd','/dr/','g','/gr/','t','/tr/'),
    mk('drop',   '掉落',  '[drɒp]',   '_rop',  'd','/dr/','g','/gr/','c','/kr/'),
    mk('flag',   '旗子',  '[flæg]',   '_lag',  'f','/fl/','b','/bl/','s','/sl/'),
    mk('flame',  '火焰',  '[fleɪm]',  '_lame', 'f','/fl/','b','/bl/','c','/kl/'),
    mk('flash',  '閃光',  '[flæʃ]',   '_lash', 'f','/fl/','b','/bl/','s','/sl/'),
    mk('float',  '漂浮',  '[floʊt]',  '_loat', 'f','/fl/','b','/bl/','g','/gl/'),
    mk('floor',  '地板',  '[flɔːr]',  '_loor', 'f','/fl/','c','/kl/','s','/sl/'),
    mk('frame',  '框架',  '[freɪm]',  '_rame', 'f','/fr/','b','/br/','p','/pr/'),
    mk('fresh',  '新鮮',  '[frɛʃ]',   '_resh', 'f','/fr/','p','/pr/','b','/br/'),
    mk('frost',  '霜',    '[frɒst]',  '_rost', 'f','/fr/','c','/kr/','b','/br/'),
    mk('glad',   '高興',  '[glæd]',   '_lad',  'g','/gl/','b','/bl/','f','/fl/'),
    mk('glass',  '玻璃',  '[glæs]',   '_lass', 'g','/gl/','b','/bl/','c','/kl/'),
    mk('glow',   '發光',  '[gloʊ]',   '_low',  'g','/gl/','b','/bl/','f','/fl/'),
    mk('grab',   '抓',    '[græb]',   '_rab',  'g','/gr/','b','/br/','d','/dr/'),
    mk('grape',  '葡萄',  '[greɪp]',  '_rape', 'g','/gr/','t','/tr/','d','/dr/'),
    mk('grin',   '咧嘴',  '[grɪn]',   '_rin',  'g','/gr/','d','/dr/','b','/br/'),
    mk('grow',   '生長',  '[groʊ]',   '_row',  'g','/gr/','b','/br/','c','/kr/'),

    // 子音叢集 pl/pr/sl/sp/str × 20
    mk('place',  '地方',  '[pleɪs]',  '_lace', 'p','/pl/','b','/bl/','f','/fl/'),
    mk('plan',   '計畫',  '[plæn]',   '_lan',  'p','/pl/','b','/bl/','c','/kl/'),
    mk('plant',  '植物',  '[plænt]',  '_lant', 'p','/pl/','b','/bl/','f','/fl/'),
    mk('play',   '玩耍',  '[pleɪ]',   '_lay',  'p','/pl/','b','/bl/','c','/kl/'),
    mk('pluck',  '撥',    '[plʌk]',   '_luck', 'p','/pl/','b','/bl/','f','/fl/'),
    mk('price',  '價格',  '[praɪs]',  '_rice', 'p','/pr/','b','/br/','f','/fr/'),
    mk('pride',  '驕傲',  '[praɪd]',  '_ride', 'p','/pr/','b','/br/','g','/gr/'),
    mk('print',  '印刷',  '[prɪnt]',  '_rint', 'p','/pr/','g','/gr/','b','/br/'),
    mk('probe',  '探測',  '[proʊb]',  '_robe', 'p','/pr/','g','/gr/','b','/br/'),
    mk('proud',  '驕傲的','[praʊd]',  '_roud', 'p','/pr/','g','/gr/','c','/kr/'),
    mk('slam',   '猛擊',  '[slæm]',   '_lam',  's','/sl/','b','/bl/','f','/fl/'),
    mk('slap',   '拍打',  '[slæp]',   '_lap',  's','/sl/','c','/kl/','f','/fl/'),
    mk('slice',  '切片',  '[slaɪs]',  '_lice', 's','/sl/','b','/bl/','g','/gl/'),
    mk('slim',   '苗條',  '[slɪm]',   '_lim',  's','/sl/','b','/bl/','g','/gl/'),
    mk('spin',   '旋轉',  '[spɪn]',   '_pin',  's','/sp/','t','/tr/','b','/br/'),
    mk('spray',  '噴',    '[spreɪ]',  '_pray', 's','/spr/','b','/br/','g','/gr/'),
    mk('spread', '展開',  '[sprɛd]',  '_read', 's','/spr/','b','/br/','t','/tr/'),
    mk('street', '街道',  '[striːt]', '_treet','s','/str/','b','/br/','f','/fr/'),
    mk('strong', '強壯',  '[strɒŋ]',  '_trong','s','/str/','b','/br/','t','/tr/'),
    mk('string', '線',    '[strɪŋ]',  '_tring','s','/str/','b','/br/','c','/kr/'),

    // 子音叢集 sw/tr/tw/sc/sk/sn/sp/st × 30
    mk('swim',   '游泳',  '[swɪm]',   '_wim',  's','/sw/','t','/tr/','b','/br/'),
    mk('swing',  '盪',    '[swɪŋ]',   '_wing', 's','/sw/','b','/br/','t','/tr/'),
    mk('track',  '追蹤',  '[træk]',   '_rack', 't','/tr/','b','/br/','g','/gr/'),
    mk('trade',  '貿易',  '[treɪd]',  '_rade', 't','/tr/','b','/br/','g','/gr/'),
    mk('train',  '火車',  '[treɪn]',  '_rain', 't','/tr/','b','/br/','d','/dr/'),
    mk('trick',  '技巧',  '[trɪk]',   '_rick', 't','/tr/','b','/br/','g','/gr/'),
    mk('trip',   '旅行',  '[trɪp]',   '_rip',  't','/tr/','d','/dr/','g','/gr/'),
    mk('truck',  '卡車',  '[trʌk]',   '_ruck', 't','/tr/','b','/br/','d','/dr/'),
    mk('twin',   '雙胞胎','[twɪn]',   '_win',  't','/tw/','s','/sw/','b','/br/'),
    mk('twist',  '扭轉',  '[twɪst]',  '_wist', 't','/tw/','s','/sw/','b','/br/'),
    mk('scale',  '鱗片',  '[skeɪl]',  '_cale', 's','/sk/','b','/br/','g','/gr/'),
    mk('scan',   '掃描',  '[skæn]',   '_can',  's','/sk/','b','/br/','p','/pl/'),
    mk('scare',  '嚇',    '[skɛr]',   '_care', 's','/sk/','b','/br/','t','/tr/'),
    mk('skull',  '頭骨',  '[skʌl]',   '_kull', 's','/sk/','b','/br/','f','/fl/'),
    mk('snake',  '蛇',    '[sneɪk]',  '_nake', 's','/sn/','b','/br/','t','/tr/'),
    mk('snap',   '折斷',  '[snæp]',   '_nap',  's','/sn/','b','/br/','c','/kr/'),
    mk('sneak',  '偷偷摸摸','[sniːk]','_neak', 's','/sn/','b','/br/','t','/tr/'),
    mk('space',  '太空',  '[speɪs]',  '_pace', 's','/sp/','b','/br/','t','/tr/'),
    mk('spark',  '火花',  '[spɑːk]',  '_park', 's','/sp/','b','/br/','d','/dr/'),
    mk('speak',  '說話',  '[spiːk]',  '_peak', 's','/sp/','b','/br/','t','/tr/'),
    mk('spend',  '花費',  '[spɛnd]',  '_pend', 's','/sp/','b','/br/','t','/tr/'),
    mk('split',  '分裂',  '[splɪt]',  '_plit', 's','/spl/','b','/bl/','f','/fl/'),
    mk('stack',  '堆疊',  '[stæk]',   '_tack', 's','/st/','b','/br/','t','/tr/'),
    mk('stamp',  '郵票',  '[stæmp]',  '_tamp', 's','/st/','b','/br/','c','/kr/'),
    mk('stand',  '站立',  '[stænd]',  '_tand', 's','/st/','b','/br/','g','/gr/'),
    mk('star',   '星星',  '[stɑːr]',  '_tar',  's','/st/','b','/br/','t','/tr/'),
    mk('start',  '開始',  '[stɑːrt]', '_tart', 's','/st/','b','/br/','c','/kr/'),
    mk('stay',   '停留',  '[steɪ]',   '_tay',  's','/st/','b','/br/','p','/pl/'),
    mk('step',   '步驟',  '[stɛp]',   '_tep',  's','/st/','b','/br/','t','/tr/'),
    mk('stone',  '石頭',  '[stoʊn]',  '_tone', 's','/st/','b','/br/','t','/tr/'),
  ].map(q => ({ ...q, level: 'high' }));

  // ══════════════════════════════════════════
  // 多益600分單字（80 題）
  // ══════════════════════════════════════════
  const toeic600 = [
    // /æ/ 職場常見
    mk('manage',  '管理',   '[ˈmænɪdʒ]', 'm_nage',  'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('cancel',  '取消',   '[ˈkænsəl]', 'c_ncel',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('pattern', '模式',   '[ˈpætərn]', 'p_ttern', 'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('salary',  '薪水',   '[ˈsæləri]', 's_lary',  'a','/æ/','e','/ɛ/','o','/ɒ/'),
    mk('travel',  '旅行',   '[ˈtrævəl]', 'tr_vel',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('factory', '工廠',   '[ˈfæktəri]','f_ctory', 'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('package', '包裹',   '[ˈpækɪdʒ]', 'p_ckage', 'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('balance', '餘額',   '[ˈbæləns]', 'b_lance', 'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('damage',  '損害',   '[ˈdæmɪdʒ]', 'd_mage',  'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('passage', '段落',   '[ˈpæsɪdʒ]', 'p_ssage', 'a','/æ/','e','/ɛ/','i','/ɪ/'),
    // /ɛ/ 職場常見
    mk('benefit', '福利',   '[ˈbɛnɪfɪt]','b_nefit', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('section', '部門',   '[ˈsɛkʃən]', 's_ction', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('rental',  '租賃',   '[ˈrɛntəl]', 'r_ntal',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('expense', '費用',   '[ɪkˈspɛns]','exp_nse', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('budget',  '預算',   '[ˈbʌdʒɪt]', 'b_dget',  'u','/ʌ/','e','/ɛ/','a','/æ/'),
    mk('vendor',  '供應商', '[ˈvɛndər]', 'v_ndor',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('tender',  '投標',   '[ˈtɛndər]', 't_nder',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('method',  '方法',   '[ˈmɛθəd]',  'm_thod',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('vessel',  '船隻',   '[ˈvɛsəl]',  'v_ssel',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('effort',  '努力',   '[ˈɛfərt]',  '_ffort',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    // /ɪ/ 職場常見
    mk('discuss', '討論',   '[dɪˈskʌs]', 'd_scuss', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('submit',  '提交',   '[səbˈmɪt]', 'subm_t',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('exhibit', '展覽',   '[ɪgˈzɪbɪt]','exh_bit', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('district','地區',   '[ˈdɪstrɪkt]','d_strict','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('digital', '數位的', '[ˈdɪdʒɪtəl]','d_gital', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('limit',   '限制',   '[ˈlɪmɪt]',  'l_mit',   'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('visit',   '拜訪',   '[ˈvɪzɪt]',  'v_sit',   'i','/ɪ/','e','/ɛ/','u','/ʌ/'),
    mk('finish',  '完成',   '[ˈfɪnɪʃ]',  'f_nish',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('system',  '系統',   '[ˈsɪstəm]', 's_stem',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('signal',  '信號',   '[ˈsɪgnəl]', 's_gnal',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    // /ɑːr/ 職場常見
    mk('charge',  '收費',   '[tʃɑːrdʒ]', 'ch_rge',  'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('partner', '夥伴',   '[ˈpɑːrtnər]','p_rtner', 'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('target',  '目標',   '[ˈtɑːrgɪt]','t_rget',  'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('market',  '市場',   '[ˈmɑːrkɪt]','m_rket',  'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('parking', '停車',   '[ˈpɑːrkɪŋ]','p_rking', 'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    // /ɔːr/ 職場常見
    mk('report',  '報告',   '[rɪˈpɔːrt]','rep_rt',  'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('export',  '出口',   '[ˈɛkspɔːrt]','exp_rt', 'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('import',  '進口',   '[ˈɪmpɔːrt]','imp_rt',  'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('support', '支援',   '[səˈpɔːrt]','supp_rt', 'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('shortage','短缺',   '[ˈʃɔːrtɪdʒ]','sh_rtage','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    // /ɜːr/ 職場常見
    mk('service', '服務',   '[ˈsɜːrvɪs]','s_rvice', 'er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('confirm', '確認',   '[kənˈfɜːrm]','conf_rm', 'ir','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('purchase','購買',   '[ˈpɜːrtʃəs]','p_rchase','ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('survey',  '調查',   '[ˈsɜːrveɪ]','s_rvey',  'ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('urgent',  '緊急的', '[ˈɜːrdʒənt]','_rgent',  'ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    // /eɪ/ 職場常見
    mk('payment', '付款',   '[ˈpeɪmənt]','p_yment', 'ay','/eɪ/','ai','/eɪ/','ei','/iː/'),
    mk('contain', '包含',   '[kənˈteɪn]','cont_in', 'ai','/eɪ/','ee','/iː/','oo','/uː/'),
    mk('detail',  '細節',   '[ˈdiːteɪl]','det_il',  'ai','/eɪ/','ee','/iː/','oo','/uː/'),
    mk('maintain','維持',   '[meɪnˈteɪn]','m_intain','ai','/eɪ/','ee','/iː/','oo','/uː/'),
    mk('explain', '解釋',   '[ɪkˈspleɪn]','expl_in', 'ai','/eɪ/','ee','/iː/','oo','/uː/'),
    // /aʊ/ 職場常見
    mk('account', '帳戶',   '[əˈkaʊnt]', 'acc__nt', 'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('amount',  '金額',   '[əˈmaʊnt]', 'am__nt',  'ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('announce','宣布',   '[əˈnaʊns]', 'ann__nce','ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('discount','折扣',   '[ˈdɪskaʊnt]','disc__nt','ou','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    mk('allow',   '允許',   '[əˈlaʊ]',   'all_w',   'ow','/aʊ/','oi','/ɔɪ/','ee','/iː/'),
    // /ʌ/ 職場常見
    mk('company', '公司',   '[ˈkʌmpəni]','c_mpany', 'o','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('trouble', '麻煩',   '[ˈtrʌbəl]', 'tr_uble', 'ou','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('outcome', '結果',   '[ˈaʊtkʌm]', 'outc_me', 'o','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('budget',  '預算',   '[ˈbʌdʒɪt]', 'b_dget',  'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('function','功能',   '[ˈfʌŋkʃən]','f_nction','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('customer','顧客',   '[ˈkʌstəmər]','c_stomer','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('discuss', '討論',   '[dɪˈskʌs]', 'disc_ss', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('result',  '結果',   '[rɪˈzʌlt]', 'res_lt',  'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('conduct', '執行',   '[ˈkɒndʌkt]','cond_ct', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('product', '產品',   '[ˈprɒdʌkt]','prod_ct', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    // 混合
    mk('proposal','提案',   '[prəˈpoʊzəl]','prop_sal','o','/oʊ/','a','/æ/','e','/ɛ/'),
    mk('contract','合約',   '[ˈkɒntrækt]','contr_ct','a','/æ/','e','/ɛ/','o','/ɒ/'),
    mk('meeting', '會議',   '[ˈmiːtɪŋ]', 'm__ting', 'ee','/iː/','ea','/ɛ/','ai','/eɪ/'),
    mk('process', '流程',   '[ˈprɒsɛs]', 'pr_cess', 'o','/ɒ/','a','/æ/','u','/ʌ/'),
    mk('receive', '收到',   '[rɪˈsiːv]', 'rec__ve', 'ei','/iː/','ai','/eɪ/','oi','/ɔɪ/'),
    mk('provide', '提供',   '[prəˈvaɪd]','prov_de', 'i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('require', '需要',   '[rɪˈkwaɪər]','requ_re','i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('promote', '推廣',   '[prəˈmoʊt]','prom_te', 'o','/oʊ/','a','/æ/','e','/ɛ/'),
    mk('involve', '涉及',   '[ɪnˈvɒlv]', 'inv_lve', 'o','/ɒ/','a','/æ/','u','/ʌ/'),
    mk('reduce',  '減少',   '[rɪˈduːs]', 'red_ce',  'u','/uː/','o','/oʊ/','a','/æ/'),
  ].map(q => ({ ...q, level: 'toeic600' }));

  // ══════════════════════════════════════════
  // 多益999分單字（80 題）
  // ══════════════════════════════════════════
  const toeic999 = [
    // /æ/ 高難度
    mk('abstract',  '抽象的', '[ˈæbstrækt]', '_bstract',  'a','/æ/','e','/ɛ/','u','/ʌ/'),
    mk('catalyst',  '催化劑', '[ˈkætəlɪst]', 'c_talyst',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('paradigm',  '典範',   '[ˈpærədaɪm]', 'p_radigm',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('transaction','交易',  '[trænˈzækʃən]','tr_nsaction','a','/æ/','e','/ɛ/','o','/ɒ/'),
    mk('collapse',  '崩潰',   '[kəˈlæps]',   'coll_pse',  'a','/æ/','e','/ɛ/','i','/ɪ/'),
    // /ɛ/ 高難度
    mk('revenue',   '收益',   '[ˈrɛvɪnjuː]', 'r_venue',   'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('delegate',  '代表',   '[ˈdɛlɪgeɪt]', 'd_legate',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('precedent', '先例',   '[ˈprɛsɪdənt]','pr_cedent', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('prevalent', '普遍的', '[ˈprɛvələnt]', 'pr_valent', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('negligent', '疏忽的', '[ˈnɛglɪdʒənt]','n_gligent','e','/ɛ/','a','/æ/','i','/ɪ/'),
    // /ɪ/ 高難度
    mk('implicit',  '隱含的', '[ɪmˈplɪsɪt]', 'impl_cit',  'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('initiative','主動性', '[ɪˈnɪʃɪətɪv]','_nitiative','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('innovative','創新的', '[ˈɪnəveɪtɪv]','_nnovative','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('integrity', '誠信',   '[ɪnˈtɛgrɪti]','_ntegrity', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('implement', '實施',   '[ˈɪmplɪmɛnt]','_mplement', 'i','/ɪ/','e','/ɛ/','a','/æ/'),
    // /ɑːr/ 高難度
    mk('arbitrage', '套利',   '[ˈɑːrbɪtrɑːʒ]','_rbitrage','ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('diversify', '多元化', '[daɪˈvɜːrsɪfaɪ]','div_rsify','ir','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('marginal',  '邊際的', '[ˈmɑːrdʒɪnəl]','m_rginal', 'ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('aftermath', '後果',   '[ˈɑːftərmæθ]','_ftermath','ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    mk('arbitrary', '任意的', '[ˈɑːrbɪtrɛri]','_rbitrary','ar','/ɑːr/','or','/ɔːr/','er','/ɜːr/'),
    // /ɔːr/ 高難度
    mk('portfolio', '投資組合','[pɔːrtˈfoʊlioʊ]','p_rtfolio','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('workforce', '勞動力', '[ˈwɜːrkfɔːrs]','w_rkforce','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('outperform','表現優於','[ˌaʊtpərˈfɔːrm]','outperf_rm','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('shortfall', '不足額', '[ˈʃɔːrtfɔːl]','sh_rtfall','or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    mk('enforce',   '執行',   '[ɪnˈfɔːrs]',  'enf_rce',  'or','/ɔːr/','ar','/ɑːr/','er','/ɜːr/'),
    // /ɜːr/ 高難度
    mk('expertise', '專業知識','[ˌɛkspɜːrˈtiːz]','exp_rtise','er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('turbulence','動盪',   '[ˈtɜːrbjʊləns]','t_rbulence','ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('assertion', '斷言',   '[əˈsɜːrʃən]', 'ass_rtion','er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('determine', '確定',   '[dɪˈtɜːrmɪn]','det_rmine','er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('personnel', '人事',   '[ˌpɜːrsəˈnɛl]','p_rsonnel','er','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    // /eɪ/ 高難度
    mk('appraisal', '評估',   '[əˈpreɪzəl]', 'appr_isal','ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('negotiate', '談判',   '[nɪˈgoʊʃieɪt]','neg_tiate','a','/eɪ/','e','/iː/','o','/oʊ/'),
    mk('stakeholder','利害關係人','[ˈsteɪkhoʊldər]','st_keholder','a','/eɪ/','e','/iː/','o','/oʊ/'),
    mk('sustain',   '維持',   '[səˈsteɪn]',  'sust_in',   'ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('complaint', '投訴',   '[kəmˈpleɪnt]','compl_int', 'ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    // /aɪ/ 高難度
    mk('liability', '責任',   '[ˌlaɪəˈbɪlɪti]','li_bility','i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('viable',    '可行的', '[ˈvaɪəbəl]',  'v__ble',    'ia','/aɪ/','ee','/iː/','ai','/eɪ/'),
    mk('compliance','合規',   '[kəmˈplaɪəns]','compl__nce','i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('supplier',  '供應商', '[səˈplaɪər]', 'suppl__r',  'ie','/aɪ/','ee','/iː/','ai','/eɪ/'),
    mk('identify',  '識別',   '[aɪˈdɛntɪfaɪ]','_dentify', 'i','/aɪ/','e','/ɛ/','a','/æ/'),
    // /oʊ/ 高難度
    mk('proposal',  '提案',   '[prəˈpoʊzəl]','prop_sal',  'o','/oʊ/','a','/æ/','u','/ʌ/'),
    mk('protocol',  '協議',   '[ˈproʊtəkɒl]','pr_tocol',  'o','/oʊ/','a','/æ/','u','/ʌ/'),
    mk('component', '組成',   '[kəmˈpoʊnənt]','comp_nent', 'o','/oʊ/','a','/æ/','e','/ɛ/'),
    mk('overhead',  '間接費用','[ˈoʊvərˌhɛd]','_verhead',  'o','/oʊ/','a','/æ/','e','/ɛ/'),
    mk('postpone',  '延後',   '[poʊstˈpoʊn]','p_stpone',  'o','/oʊ/','a','/æ/','e','/ɛ/'),
    // /ʌ/ 高難度
    mk('fundamental','基本的','[ˌfʌndəˈmɛntəl]','f_ndamental','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('dysfunction','功能失調','[dɪsˈfʌŋkʃən]','dysf_nction','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('disruption','中斷',   '[dɪsˈrʌpʃən]','disr_ption', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('redundancy','冗員',   '[rɪˈdʌndənsi]','red_ndancy', 'u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('assumption','假設',   '[əˈsʌmpʃən]', 'ass_mption','u','/ʌ/','a','/æ/','e','/ɛ/'),
    // 混合高難度
    mk('acquisition','收購',  '[ˌækwɪˈzɪʃən]','_cquisition','a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('consecutive','連續的','[kənˈsɛkjʊtɪv]','cons_cutive','e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('entrepreneur','創業家','[ˌɒntrəprəˈnɜːr]','entrepren_ur','ur','/ɜːr/','ar','/ɑːr/','or','/ɔːr/'),
    mk('infrastructure','基礎建設','[ˈɪnfrəstrʌktʃər]','infrastr_cture','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('sustainability','可持續性','[səˌsteɪnəˈbɪlɪti]','sust_inability','ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('depreciation','折舊',  '[dɪˌpriːʃɪˈeɪʃən]','depr_ciation','ia','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('restructure','重組',   '[riːˈstrʌktʃər]','restr_cture','u','/ʌ/','a','/æ/','e','/ɛ/'),
    mk('confidential','機密的','[ˌkɒnfɪˈdɛnʃəl]','conf_dential','e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('prerequisite','先決條件','[priːˈrɛkwɪzɪt]','prerequ_site','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('collaborate','合作',   '[kəˈlæbəreɪt]','coll_borate','a','/æ/','e','/ɛ/','o','/ɒ/'),
    mk('benchmark',  '基準',   '[ˈbɛntʃmɑːrk]','b_nchmark', 'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('constraint', '限制',   '[kənˈstreɪnt]','constr_int', 'ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
    mk('mitigation', '緩解',   '[ˌmɪtɪˈgeɪʃən]','mit_gation','a','/eɪ/','e','/iː/','o','/oʊ/'),
    mk('volatility', '波動性', '[ˌvɒləˈtɪlɪti]','vol_tility','a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('discrepancy','差異',   '[dɪsˈkrɛpənsi]','discr_pancy','e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('contingency','應急計畫','[kənˈtɪndʒənsi]','cont_ngency','i','/ɪ/','e','/ɛ/','a','/æ/'),
    mk('expedite',   '加速',   '[ˈɛkspɪdaɪt]','exp_dite',   'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('incentive',  '激勵',   '[ɪnˈsɛntɪv]', 'inc_ntive',  'e','/ɛ/','a','/æ/','i','/ɪ/'),
    mk('compliance', '合規',   '[kəmˈplaɪəns]','compl_ance', 'i','/aɪ/','e','/ɛ/','a','/æ/'),
    mk('allocation', '分配',   '[ˌæləˈkeɪʃən]','_llocation', 'a','/æ/','e','/ɛ/','i','/ɪ/'),
    mk('streamline', '精簡化', '[ˈstriːmlaɪn]','str__mline', 'ea','/iː/','ai','/eɪ/','oi','/ɔɪ/'),
    mk('sustainable','可持續的','[səˈsteɪnəbəl]','sust_inable','ai','/eɪ/','ee','/iː/','oi','/ɔɪ/'),
  ].map(q => ({ ...q, level: 'toeic999' }));

  // Fisher-Yates shuffle
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getQuestions(level) {
    const bank = { elementary, middle, high, toeic600, toeic999 }[level] || elementary;
    const customQs = CustomWords.buildQuestions();
    // 所有翻譯詞（用來隨機選干擾選項）
    const allTL = bank.map(q => q.translation);
    const shuffledBank = shuffle([...bank]).map(q => {
      const others = shuffle(allTL.filter(t => t !== q.translation));
      return { ...q, distractors: [{ letter: others[0] }, { letter: others[1] }] };
    });
    return shuffle([...shuffledBank, ...customQs]);
  }

  return { getQuestions };
})();
