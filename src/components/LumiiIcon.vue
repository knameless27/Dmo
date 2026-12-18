<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-for="(path,index) in paths[name] || paths.activity" :key="index" :d="path" />
  </svg>
</template>
<script>
const paths = {
  dashboard:["M3 3h8v8H3z","M14 3h7v5h-7z","M14 11h7v10h-7z","M3 14h8v7H3z"],
  calendar:["M4 5h16v16H4z","M8 3v4","M16 3v4","M4 10h16","M8 14h2","M14 14h2"],
  patients:["M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2","M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8","M20 8v6","M17 11h6"],
  encounter:["M12 5v14","M5 12h14","M4 4h16v16H4z"],
  treatment:["M6 3h12","M7 3v5l-3 11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2L17 8V3","M7 8h10","M8 14h8"],
  people:["M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2","M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8","M20 8v6","M17 11h6"],
  services:["M12 3 21 12 12 21 3 12 12 3z","M9 12h6","M12 9v6"],
  procedure:["M8 3h8v4H8z","M6 7h12v14H6z","M9 11h6","M9 15h6"],
  consent:["M6 3h9l4 4v14H6z","M15 3v5h4","M9 12h7","M9 16h7"],
  home:["M3 11 12 4l9 7","M5 10v10h14V10","M9 20v-6h6v6"],
  search:["M20 20l-4.5-4.5","M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z"],
  more:["M5 12h.01","M12 12h.01","M19 12h.01"],
  settings:["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z","M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 3.1-.2-.1a1.7 1.7 0 0 0-1.8.2l-.2.1h-3.6l-.1-.2a1.7 1.7 0 0 0-1.5-1h-.3l-.2.1-3.1-1.8.1-.2a1.7 1.7 0 0 0-.2-1.8l-.1-.2v-3.6l.2-.1a1.7 1.7 0 0 0 1-1.5v-.3l-.1-.2 1.8-3.1.2.1a1.7 1.7 0 0 0 1.8-.2l.2-.1h3.6l.1.2a1.7 1.7 0 0 0 1.5 1h.3l.2-.1 3.1 1.8-.1.2a1.7 1.7 0 0 0 .2 1.8l.1.2v3.6z"],
  activity:["M3 12h4l3-8 4 16 3-8h4"],
};
export default { props:{name:{type:String,required:true},size:{type:Number,default:18}}, data(){return{paths}} };
</script>
