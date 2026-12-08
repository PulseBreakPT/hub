export const regionSceneSource = 'https://www.rockstargames.com/VI/only-in-leonida';
const base = 'https://www.rockstargames.com/VI/_next/static/media/';
export const regionScenes = {
 'vice-city':[
  ['Basketball by the palms','A palm-lined basketball court beside a road in Vice City','Vice_City_03.0nqz~lrqdmlze.jpg'],
  ['The oceanfront','Vice City beach and the pool seen from a balcony','Vice_City_02.0c5.7qx17u9kl.jpg'],
  ['A day on the beach','Afternoon visitors near a lifeguard tower in Vice City','Vice_City_05.0~r~o0jzpp4a-.jpg'],
 ],
 'leonida-keys':[
  ['Below the surface','Two divers pass coral and a sea turtle in the Leonida Keys','Leonida_Keys_04.0hce1rw1s8pd9.jpg'],
  ['An island local','An iguana crossing the pavement in the Leonida Keys','Leonida_Keys_02.0~ptk-53gl0lq.jpg'],
  ['Out on the water','Boats and swimmers gather off the Leonida Keys','Leonida_Keys_05.0yerhvjhto-h..jpg'],
 ],
 'grassrivers':[
  ['Where the city meets the water','A speedboat approaches the Grassrivers waterfront with the city skyline beyond','Grassrivers_02.0teqs5xe2pem1.jpg'],
  ['Across the shallows','An overhead view of an airboat and alligators in the Grassrivers','Grassrivers_03.14cuv-vg9orw4.jpg'],
  ['Into the wetlands','A pickup and an airboat cross the Grassrivers swampland','Grassrivers_04.01ckpqbhxyz76.jpg'],
 ],
 'port-gellhorn':[
  ['After dark','A neon-lit club parking area in Port Gellhorn','Port_Gellhorn_04.0hd-7kzfi51q..jpg'],
  ['Outside by the fire','A group gathers around a bonfire in Port Gellhorn','Port_Gellhorn_05.0nsv0ou54n-t3.jpg'],
  ['A roadside handoff','A woman leans into the window of a car in Port Gellhorn','Port_Gellhorn_03.00c2b0eh7sm~q.jpg'],
 ],
 'ambrosia':[
  ['The refinery skyline','Industrial smokestacks on the Ambrosia skyline at night','Ambrosia_02.0wtqs05ozl.ym.jpg'],
  ['Fields at sunset','Fire and smoke rise from fields near Ambrosia','Ambrosia_04.0.2cefoguu-tt.jpg'],
  ['The roadside car wash','A car being washed outside in Ambrosia','Ambrosia_05.0olhvjqff0o4b.jpg'],
 ],
 'mount-kalaga':[
  ['Between the ridges','A road winding through steep slopes in Mount Kalaga National Park','Mount_Kalaga_National_Park_04.0e1sxnp1mln2u.jpg'],
  ['Above the trees','A helicopter above a wooded ridge in Mount Kalaga National Park','Mount_Kalaga_National_Park_02.0f24dhopdprvx.jpg'],
  ['Mud and mountain trails','Dirt-bike riders cross a muddy trail in Mount Kalaga National Park','Mount_Kalaga_National_Park_01.0v5fl0f83hjv_.jpg'],
 ],
};
export const regionSceneUrl = (file,width) => base+file+'?akim=1&imdensity=1&imwidth='+width;
