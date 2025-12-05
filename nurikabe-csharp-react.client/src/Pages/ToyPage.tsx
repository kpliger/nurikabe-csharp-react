
import { useEffect, useRef, useState } from "react";
import AppLayout from "../Components/AppLayout.tsx";

function Home() {
	const [count , setCount] = useState(0);
	const count_r = useRef(0);

	useEffect(()=>{
		count_r.current = count;
	}, [count])

	async function kpl(){
		// const response = await fetch('api/fetchapi');
		// const data = await response.text();
		// console.log(data);
		// setApi()
	}
	function addMore(v){
		return v+100;
	}
	async function handleClick(e){
		setCount(prev=> prev+2)
		console.log(count)
		setCount(prev=> prev+2)
		console.log(count_r.current)
	}


	return (
		<AppLayout>
			Count: {count} <br />
			<button className='btn btn-primary' onClick={handleClick}>Click</button>
		</AppLayout>
	);
}

export default Home;
