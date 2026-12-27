const slots=['book','leaf','camera','journal','bag','basket','orange','board','boat']
const props=['satchel','thread','pencil','cloth']
export function artIcon(name){
 const image=new Image()
 image.className='paint '+name
 const file=props.includes(name)?'prop-'+props.indexOf(name):'tile-'+slots.indexOf(name)
 image.src='./assets/ui/'+file+'.webp'
 image.alt=''
 return image
}
