import type { Service, Settings, Work } from './types';

export const settings: Settings = {
  phone: { label: '033 700 711', href: 'tel:+37433700711' },
  phoneAlt: { label: '055 651 650', href: 'tel:+37455651650' },
  email: 'maqrutyunsp@mail.ru',
  mapUrl: 'https://yandex.ru/maps/10262/yerevan/house/YE0YcwZlSkQEQFpqfX10dHxiZA==/?ll=44.515313%2C40.155010&z=16',
  videoId: '3ZsfBCrKuKc',
  address: { hy: 'Սասունցի Դավթի 13/1', ru: 'ул. Сасунци Давида, 13/1', en: '13/1 Sasuntsi Davit St.' },
  legalName: { hy: '«Մաքրություն» ՍՊԸ', ru: 'ООО «Макрутюн»', en: 'Makrutyun LLC' },
  facts: { years: 10, employees: 100, jobs: 450 },
};

export const services: Service[] = [
  {
    id: 'municipal-waste', image: 'night-truck', focus: '50% 60%',
    title: { hy: 'Համայնքային աղբահանություն', ru: 'Вывоз мусора в общинах', en: 'Municipal waste collection' },
    text: {
      hy: 'Աղբը հավաքում ենք գյուղերում և քաղաքներում և տանում մեր մեքենաներով։',
      ru: 'Собираем мусор в сёлах и городах и вывозим на своих машинах.',
      en: 'We collect waste in villages and cities and take it away in our own trucks.',
    },
  },
  {
    id: 'municipal-cleaning', image: 'vacuum', focus: '50% 70%',
    title: { hy: 'Համայնքների սանիտարական մաքրում', ru: 'Санитарная уборка общин', en: 'Municipal sanitary cleaning' },
    text: {
      hy: 'Մաքրում ենք փողոցները, բակերը և մայթերը։',
      ru: 'Убираем улицы, дворы и тротуары.',
      en: 'We clean streets, yards and sidewalks.',
    },
  },
  {
    id: 'commercial-waste', image: 'city-truck',
    title: { hy: 'Աղբահանություն բիզնեսի համար', ru: 'Вывоз мусора для бизнеса', en: 'Waste removal for businesses' },
    text: {
      hy: 'Խանութներ, հյուրանոցներ, ռեստորաններ, արտադրամասեր։ Գալիս ենք պայմանավորված ժամին։',
      ru: 'Магазины, гостиницы, рестораны, производства. Приезжаем в согласованное время.',
      en: 'Shops, hotels, restaurants, production sites. We come at the agreed time.',
    },
  },
  {
    id: 'commercial-cleaning', image: 'commercial-cleaning',
    title: { hy: 'Առևտրային տարածքների մաքրում', ru: 'Уборка коммерческих территорий', en: 'Cleaning of commercial premises' },
    text: {
      hy: 'Մաքրում ենք շենքի շուրջը, մուտքերը և կայանատեղիները։',
      ru: 'Убираем территорию вокруг здания, входы и парковки.',
      en: 'We clean the grounds around the building, the entrances and the parking areas.',
    },
  },
  {
    id: 'events', image: 'team-festival', focus: '50% 75%',
    title: { hy: 'Մաքրում միջոցառումների ժամանակ', ru: 'Уборка на праздниках и мероприятиях', en: 'Cleaning for festivals and events' },
    text: {
      hy: 'Աղբահանություն և մաքրում տոնի ընթացքում և դրանից հետո։',
      ru: 'Вывоз мусора и уборка во время праздника и после него.',
      en: 'Waste collection and cleaning during the event and after it.',
    },
  },
  {
    id: 'machinery', image: 'road-sweeper',
    title: { hy: 'Մաքրում հատուկ տեխնիկայով', ru: 'Уборка спецтехникой', en: 'Cleaning with special machinery' },
    text: {
      hy: 'Ճանապարհների համար՝ ավլող մեքենա, մայթերի համար՝ ձեռքի փոշեծծիչ։',
      ru: 'Для дорог подметальная машина, для тротуаров ручной пылесос.',
      en: 'A street sweeper for the roads, a handheld vacuum for the sidewalks.',
    },
  },
  {
    id: 'sorting', image: 'sorting-truck', focus: '85% 50%',
    title: { hy: 'Աղբի տեսակավորում', ru: 'Сортировка мусора', en: 'Waste sorting' },
    text: {
      hy: 'Թուղթը, պլաստիկը և ապակին հավաքում ենք առանձին աղբամաններով։',
      ru: 'Бумагу, пластик и стекло собираем в отдельные контейнеры.',
      en: 'Paper, plastic and glass are collected in separate bins.',
    },
  },
  {
    id: 'cleaning', image: 'bin-washing', focus: '50% 38%',
    title: { hy: 'Աղբամանների լվացում և ախտահանում', ru: 'Мойка и дезинфекция баков', en: 'Washing and disinfecting bins' },
    text: {
      hy: 'Աղբամանները պարբերաբար լվանում և ախտահանում ենք տեղում։',
      ru: 'Регулярно моем и дезинфицируем баки на месте.',
      en: 'We regularly wash and disinfect waste bins on the spot.',
    },
  },
];

export const works: Work[] = [
  {
    id: 'yeghegnadzor', image: 'team-festival', focus: '50% 75%',
    place: { hy: 'Եղեգնաձոր', ru: 'Ехегнадзор', en: 'Yeghegnadzor' },
    text: {
      hy: 'Փառատոնի աղբահանությունը և մաքրումը, ներառյալ փողոցներն ու մայթերը։',
      ru: 'Вывоз мусора и уборка на фестивале, включая улицы и тротуары.',
      en: 'Waste collection and cleaning for the festival, including the streets and sidewalks.',
    },
  },
  {
    id: 'metsamor', image: 'bin-washing',
    place: { hy: 'Մեծամոր', ru: 'Мецамор', en: 'Metsamor' },
    text: {
      hy: 'Քաղաքի աղբամանները լվացված և ախտահանված են։',
      ru: 'Городские мусорные баки вымыты и продезинфицированы.',
      en: 'The city’s waste bins have been washed and disinfected.',
    },
  },
  {
    id: 'noravan', image: 'road-shoulder',
    place: { hy: 'Նորավան', ru: 'Нораван', en: 'Noravan' },
    text: {
      hy: 'Գյուղի սանիտարական մաքրում և աղբահանություն։ Աշխատանքը շարունակվում է ամեն օր։',
      ru: 'Санитарная уборка и вывоз мусора в селе. Работа идёт каждый день.',
      en: 'Sanitary cleaning and waste collection in the village. The work goes on every day.',
    },
  },
  {
    id: 'nalbandyan', image: 'road-crew',
    place: { hy: 'Նալբանդյան', ru: 'Налбандян', en: 'Nalbandyan' },
    text: {
      hy: 'Փողոցների, բակերի և մայթերի մաքրում։',
      ru: 'Уборка улиц, дворов и тротуаров.',
      en: 'Streets, yards and sidewalks cleaned.',
    },
  },
];

/** Home page partners: only logos sharp enough to be shown large. Dark and light ones alternate. */
export const featuredPartners = [
  '4888-2', '4893-2', '4886-2', '4915-2', '4912-3', '4897-2', '4908-2', '4937-3', '8703-2', '4904-2',
  '4927-4', '4889-2', '4902-2', '4907-3', '8699-2', '4905-2', '4895-2', '4910-3', '4890-2', '8702-2',
];
