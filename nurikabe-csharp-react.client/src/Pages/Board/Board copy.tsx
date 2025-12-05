import React, { useState, useRef, useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import './board.css'
import AppLayout from "../../Components/AppLayout";

// import "@tailwindcss/vite"
import "tailwindcss"
import { UserContext } from "../../Components/AuthorizeView";

import dayjs from "dayjs";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateCalendar, } from "@mui/x-date-pickers";
import { ThemeProvider, createTheme } from '@mui/material/styles';


function Board(props:any) {
	const navigate = useNavigate();
	const user:any = React.useContext(UserContext);

	const urlParams = useParams();
	// const location = useLocation();
	const isInitialized = useRef(false);

	// const $loading = useLoading({});
	const [loading, setLoading] = useState(true);
	const zoomed = useRef(false);


	const theme = createTheme({
		colorSchemes: {
			dark: true,
		},
	});

	const directions = {
		"left":[0,-1],
		"top":[-1,0],
		"right":[0,1],
		"bottom":[1,0],
	}
	const inverseDirections:object = {
		"left":'right',
		"top":'bottom',
		"right": 'left',
		"bottom":'top',
	}
	const CORNERS = {
		"tl":[-1,-1],
		"tr":[-1, 1],
		"bl":[ 1,-1],
		"br":[ 1, 1],
	}
	const isHighlighting = useRef(false);
	const totalClue = useRef(0);
	const boardSize = useRef(0);
	const hints = useRef([]);
	let ogboard:string[][] = [
		["  ","  ","  ","  ","  ","  "],
		["  ","  "," 5","  ","  ","  "],
		["  "," 1","  "," 2","  ","  "],
		["  ","  ","  ","  ","  "," 4"],
		[" 5","  ","  ","  ","  ","  "],
		["  ","  "," 2","  "," 1","  "],
		["  ","  ","  ","  ","  "," 3"],
		["  ","  ","  ","  ","  ","  "],
	];
	const move:any = useRef([]);// :number[][] = [];
	const move_r:any = useRef([]);// :number[][] = [];

	const difficulty = useRef('');
	const date = useRef(new Date());

	const [newDifficulty, setDifficulty] = useState('');
	const dateFilter = useRef('');

	const [gameTimer, setGameTimer] = useState("00:00");
	const [timerval1, setTimerVal1] = useState(0);
	const timerRunning = useRef(false);
	const interval1:any = useRef(null);//setInterval(()=>{timerval1.current++}, 1000);

	const board = useRef([
		["  ","  ","  ","  ","  ","  "],
		["  ","  "," 5","  ","  ","  "],
		["  "," 1","  "," 2","  ","  "],
		["  ","  ","  ","  ","  "," 4"],
		[" 5","  ","  ","  ","  ","  "],
		["  ","  "," 2","  "," 1","  "],
		["  ","  ","  ","  ","  "," 3"],
		["  ","  ","  ","  ","  ","  "],
	])

	const [boardClass, setBoardClass] = useState([]);
	const newBoardClass:any = useRef(null);

	const [boardZoom, setBoardZoom] = useState<number>(30.0);
	const maxZoom = useRef(40);
	const minZoom = useRef(6);
	const newPageLoader = useRef('');

	// const isDark = useDark()
	// const toggleDark = useToggle(isDark)

	const minDate = useRef(new Date("2005/01/01").getTime());
	const maxDate = useRef(Date.now());
	const difficulties = ['small', 'medium', 'large', 'mixed'];
	const [rerender, setRerender] = useState(0)

	const [startDate, setStartDate] = useState(new Date());


	// $(document).on('show.bs.modal', '.modal', async (event) =>{
	// 	await sleep(1)
	// 	$('.modal-backdrop').attr(`data-${scopeId}`,"")
	// })

	// useEffect(()=>{

	// 	// asdf.current++;
	// 	console.log(urlParams)

	// })

	// $("#wrap_board").on('pointerdown',  pointerdownHandler)
	// $("#wrap_board").on('pointermove',  pointermoveHandler)
	// $("#wrap_board").on('pointerup',  pointerupHandler)


	// $(document).on('pointerdown',"#wrap_board",  pointerdownHandler)
	// $(document).on('pointerdown',"#wrap_board",  pointerdownHandler)
	// el.onpointermove = pointermoveHandler;

	// // Use same handler for pointer{up,cancel,out,leave} events since
	// // the semantics for these events - in this app - are the same.
	// el.onpointerup = pointerupHandler;
	// el.onpointercancel = pointerupHandler;
	// el.onpointerout = pointerupHandler; //kpl(2025-11-07): commented because it's firing too much
	// el.onpointerleave = pointerupHandler;

	document.addEventListener('wheel', (ev)=>{
		// console.log('scrolling');

		if (ev.ctrlKey) {
			ev.preventDefault();
			ev.stopPropagation();
			scrollZoom(ev)
		}
	}, { passive: false })

	window.onkeyup = ((ev)=>{
		ev.preventDefault()
		ev.stopPropagation()

		// console.log(ev.code)
		if(exactMod('cs', ev) && ev.code == 'KeyZ'){
			redo();
			// console.log('ctrl+shft+z');
		}else if(exactMod('as', ev) && ev.code == 'KeyR'){
			randomFetch();
			// console.log('alt+shft+r');
		}else if (exactMod('c', ev) && ev.code == 'KeyZ') {
			undo();
			// console.log('Ctrl+z');
		}else if (exactMod('c', ev) && ev.code == 'KeyY') {
			redo();
			// console.log('Ctrl+y');
		}else {

		}
	})

	// onmount
	useEffect(()=>{
		difficulty.current = 'small';
		if(difficulties.includes(urlParams.size||'')){
			difficulty.current = urlParams.size||'';

		}
		const timezoneoffset = getTimezoneOffset();
		let initMonth = urlParams.month||'';
		let initDay  = urlParams.day||'';
		let initDate = '';

		if(initMonth.length<2) initMonth = '0'+initMonth;
		if(initDay.length<2) initDay = '0'+initDay;
		initDate = `${urlParams.year||''}-${initMonth}-${initDay}T00:00:00${timezoneoffset}`
		let startDate = new Date(initDate);
		if(startDate.toString() == 'Invalid Date'){
			if(urlParams.day!==null && urlParams.day!==undefined){
				navigate(`/board/${difficulty.current}`)
				return;
			}else{
				startDate = new Date();
			}

		}else if(startDate.getTime()<minDate.current || startDate.getTime()>maxDate.current){
			navigate(`/board/${difficulty.current}`)
			return;
		}


		// el.current = document.getElementById("wrap_board");
		// el.current.onpointerdown = pointerdownHandler;
		// el.current.onpointermove = pointermoveHandler;

		// // Use same handler for pointer{up,cancel,out,leave} events since
		// // the semantics for these events - in this app - are the same.
		// el.current.onpointerup = pointerupHandler;
		// // el.current.onpointercancel = pointerupHandler;
		// // el.current.onpointerout = pointerupHandler; //kpl(2025-11-07): commented because it's firing too much
		// // el.current.onpointerleave = pointerupHandler;

		$('#btnNew').focus();

		$('body').append(`<div id='loader-overlay'>
			<div class="loader-blanket">
			</div>
			<i class="loader-spinner fa fa-spinner fa-pulse"></i>
		</div>`);

		isInitialized.current = true;
		// clearBoard(board.current)
		// console.log(newBoardClass.current)
		findPuzzleByDate(startDate)
		setDifficulty(difficulty.current);
		date.current=startDate;

	}, [urlParams])

	useEffect(()=>{
		return ()=>{
			// if(newPageLoader.current === undefined) return
			// newPageLoader.current.hide()
		}
	},[])

	useEffect(()=>{
		difficulty.current = newDifficulty;
	}, [newDifficulty])
	useEffect(()=>{
		// console.log('timer effect')
		let second =  String(timerval1%60).padStart(2,'0');
		let minute =  String(parseInt(timerval1/60)).padStart(2,'0');
		setGameTimer(minute+":"+second);
	}, [timerval1])

	useEffect(()=>{
		$('#boardWrapper').css('--sqr_size', boardZoom+'px');

		const boardWrap:number = parseFloat($('#wrap_board').css('width').slice(0,-2));
		const gameboard:number = parseFloat($('#gameboard').css('width').slice(0,-2));

		if(gameboard<=boardWrap){
			$('#gameboard').removeClass('zoomed')
			zoomed.current = false;
		}else{
			$('#gameboard').addClass('zoomed')

			if(!zoomed.current){
				zoomed.current = true;
				$('#wrap_board').get(0).scrollBy({left:50})
			}
		}
	},[boardZoom])
	useEffect(()=>{
		// console.log('update boardClass', boardClass);
		// return ()=>{
		// 	console.log('unmount boardClass');
		// 	newBoardClass.current=[];
		// }
	},[boardClass])


	async function findPuzzleByDate(startDate){
		let slashDate = startDate.getFullYear()+"/"+
			(startDate.getMonth()+1)+"/"+
			startDate.getDate();
		dateFilter.current = slashDate;
		setDifficulty[difficulty.current];

		$("#loader-overlay").addClass('show');
		try {

			const response = await fetch(
				"/api/fetchapi",
				{
					method:'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						date: slashDate,
						difficulty: difficulty.current,
					})
				}
			)
			// console.log(response)
			if(!response.ok) throw response.status;

			const responseData = await response.json();
			if(responseData == "") throw "No record found";

			move.current = [];

			const data = responseData.puzzleData;
			// const h = data.gridHeight;
			const w = data.gridWidth;
			const g = data.data.startingGrid;

			board.current =[[]]

			// update scale
			// const sqrSize = $('#nurikabe').css('--sqr_size').slice(0,-2);;
			let boardWidth = $('#wrap_board').css('width'); // get board width
			boardWidth = boardWidth.slice(0,-2); // remove the unit PX

			let zoom = ((boardWidth - 16)/w)/1.8;
			zoom = Math.min(zoom, 30);
			zoom = parseFloat(zoom.toFixed(1))
			minZoom.current = zoom;
			$('#boardWrapper').css('--col_count', w);

			Object.entries(g).forEach(([k,v]) => {
				const x = parseInt(k/w);
				const y = k%w;
				if(board.current[x] == undefined) board.current[x] = [];

				if(v == 0){
					board.current[x][y]= "  ";
				}else{
					board.current[x][y]= " "+v;
				}
			});
			reset();
		} catch (err) {
			console.log(err);
			alert(`API Error: Fetching board failed. `);
		} finally {
			$("#loader-overlay").removeClass('show');
			// $('#newBoardModal').modal('hide');
			// loader.hide();
			// setRerender(prev => prev=(prev+1)/100)
		}
	}
	function reset(){

		// console.log('reset')

		board.current.forEach((row:any,indexX:number) => {
			row.forEach((column:any, indexY:number) =>{
				if([" ●", " ■"].includes(column)){
					board.current[indexX][indexY] = "  "
				}
			});
		});
		move.current = [];
		move_r.current = [];

		$('#btnLoad').prop('disabled', true);
		setBoardZoom(prev => prev = minZoom.current);
		setTimerVal1(0);
		timerRunning.current = false;
		clearInterval(interval1.current);
		clearBoard();
	}
	function clearBoard(){

		// console.log('clearBoard')
		totalClue.current = 0;
		boardSize.current = 0;
		hints.current = [];
		newBoardClass.current = [];
		board.current.forEach((row:any,indexX:number) => {
			newBoardClass.current[indexX] = [];
			row.forEach((column:any, indexY:number) =>{
				newBoardClass.current[indexX][indexY] = {
					wall: column==" ■",
					visited:false,
					"wall_highlighted": false,
					"wall_highlighted-left": false,
					"wall_highlighted-top": false,
					"wall_highlighted-right": false,
					"wall_highlighted-bottom": false,
					"island_highlighted": false,
					'root_highlight':false,
					"corner_checked":false,
					"roothint": "",
				}
				if(isNumber(column)){
					hints.current.push([indexX,indexY])
					totalClue.current+=parseInt(column);
				}
			});
		});

		$("#gameboard").removeClass('won');

		$('#btnReset').prop('disabled', false);
		$('#btnUndo').prop('disabled', false);
		$('#btnRedo').prop('disabled', false);
		$('#btnSave').prop('disabled', false);
		// $('#btnLoad').prop('disabled', false);
		$('#rangeZoom').prop('disabled', false);


		boardSize.current = (board.current.length)*(board.current[0].length)
		isHighlighting.current = false;
		autofill();
		// console.log(newBoardClass.current)
		setBoardClass(prev =>prev=newBoardClass.current);
	}
	function autofill(){
		// console.log('autofill', boardClass)
		let corners = {
			'tl':[-1,-1],
			'tr':[-1, 1],
			'bl':[ 1,-1],
			'br':[ 1, 1],
		};
		let directions2 = {
			"left"	:[ 0,-2],
			"top"	:[-2, 0],
			"right"	:[ 0, 2],
			"bottom":[ 2, 0],
		};

		hints.current.forEach(element => {
			const value = board.current[element[0]][element[1]];
			// console.log(value);
			if(value==1){
				Object.values(directions).forEach(direction => {
					if(board.current[element[0]+direction[0]] == undefined) return;
					if(board.current[element[0]+direction[0]][element[1]+direction[1]] == undefined) return;
					board.current[element[0]+direction[0]][element[1]+direction[1]]= " ■";
					newBoardClass.current[element[0]+direction[0]][element[1]+direction[1]].wall = true;
				});
				return
			}
			Object.values(corners).forEach(corner => {
				if(board.current[element[0]+corner[0]] == undefined) return;
				if(board.current[element[0]+corner[0]][element[1]+corner[1]] == undefined) return;

				const cell = board.current[element[0]+corner[0]][element[1]+corner[1]];
				if(!isNumber(cell)) return;

				if(typeof board.current[element[0]+corner[0]][element[1]] != undefined){
					board.current[element[0]+corner[0]][element[1]] = " ■";
					newBoardClass.current[element[0]+corner[0]][element[1]].wall = true;
				}
				if(typeof board.current[element[0]][element[1]+corner[1]] != undefined){
					board.current[element[0]][element[1]+corner[1]] = " ■";
					newBoardClass.current[element[0]][element[1]+corner[1]].wall = true;
				}
			});
			Object.entries(directions2).forEach(([direction,coord]) => {
				if(board.current[element[0]+coord[0]] == undefined) return;
				if(board.current[element[0]+coord[0]][element[1]+coord[1]] == undefined) return;

				const cell = board.current[element[0]+coord[0]][element[1]+coord[1]];
				if(!isNumber(cell)) return;

				if(typeof board.current[element[0]+directions[direction][0]] == undefined) return;
				if(typeof board.current[element[0]+directions[direction][0]][element[1]+directions[direction][1]] == undefined) return;

				board.current[element[0]+directions[direction][0]][element[1]+directions[direction][1]]= " ■";
				newBoardClass.current[element[0]+directions[direction][0]][element[1]+directions[direction][1]].wall = true;
			});
		});
	}

	function saveBoard(){
		localStorage.setItem('board', JSON.stringify(board.current??[[' ']]));
		localStorage.setItem('move', JSON.stringify(move.current??[[' ']]));
		$("#btnLoad").prop('disabled', false)
	}
	function loadBoard(){
		newBoardClass.current = [...boardClass];

		board.current = JSON.parse(localStorage.getItem('board')??"[[ ]]");
		move.current = JSON.parse(localStorage.getItem('move')??"[[ ]]");
		move_r.current = [];

		board.current.map((row,x)=>
			row.map((cell, y)=>
				newBoardClass.current[x][y]['wall'] = board.current[x][y] == ' ■'
			)
		)

		setBoardClass(newBoardClass.current);
		// setRerender(prev => prev=(prev+1)/100)
	}

	function resetHighlighting(){
		try{
			// console.log('resetHighlighting');
			newBoardClass.current = [...boardClass];
			if(!isHighlighting.current) throw "";
			clearHighlight();
			isHighlighting.current = false;
		}catch(ex){


		}finally{
			setBoardClass(newBoardClass.current)
		}

	}

	async function setSquare(x:number, y:number, state=''){
		newBoardClass.current = [...boardClass];
		// setRerender(prev => prev=(prev+1)/100)
		const value = board.current[x][y];
		// let validateDelay = null;

		// clearTimeout(validateDelay);
		clearHighlight();

		if(isHighlighting.current){
			isHighlighting.current = false;
			if(state.length==2){
				return;
			}
			return
		}
		if(isNumber(value)) return;
		if(!timerRunning.current){
			// console.log('timerRunning',timerRunning.current)
			timerRunning.current = true;
			interval1.current = setInterval(()=>{setTimerVal1(prev=>prev+1)}, 1000);
		}

		event.preventDefault();
		if(state=='down'){
			if(value== '  ') board.current[x][y] = ' ●';
			else if(value== ' ■')  board.current[x][y] = '  ';
			else if(value== ' ●')  board.current[x][y] = ' ■';
		}else{
			if(value== '  ') board.current[x][y] = ' ■';
			else if(value== ' ■')  board.current[x][y] = ' ●';
			else if(value== ' ●')  board.current[x][y] = '  ';
		}
		if(state == ''){
			move.current.push([x,y]);
			move_r.current= [];
		}

		newBoardClass.current[x][y]['wall'] = board.current[x][y] == ' ■'
		setBoardClass(newBoardClass.current);

		validateBoard();
	}

	async function validateBoard(){

		// console.log('validateBoard')

		let wallCount = 0;
		let root:number[] = [];

		board.current.forEach((row:any, x:number) => {
			row.forEach((column:any, y:number) =>{
				if(column != " ■") return;
				wallCount++;
				if(root.length==0) root = [x,y]
			});
		});
		if(boardSize.current !== wallCount+totalClue.current) return;

		// console.log('validating...')
		let result:any = false;

		// console.log('checkHas1Wall')
		result = await checkHas1Wall(root);
		clearHighlight()
		// console.log(result)
		if(! result) return

		// console.log('checkFor2By2')
		result = await checkFor2By2()
		// clearHighlight()
		// console.log(result)
		if(! result) return

		// clearHighlight()
		// console.log('checkHintsSatified')
		result = await checkHintsSatified()
		clearHighlight()
		// console.log(result)
		if(! result) return


		$("#gameboard").addClass('won');
		$('#btnUndo').prop('disabled', true);
		$('#btnRedo').prop('disabled', true);
		$('#btnSave').prop('disabled', true);
		$('#btnLoad').prop('disabled', true);
		$('#rangeZoom').prop('disabled', true);
		setBoardZoom(prev => prev = minZoom.current);

		timerRunning.current = false;
		clearInterval(interval1.current);
		// alert("You WON!");
		$("#exampleModal").modal('show')
		// console.log("You Won");

		// don't record if no user login
		if(user === null) return;
		recordWin();
	}
	function clearHighlight(){
		newBoardClass.current.forEach((row:any) => {
			row.forEach((element:any) => {
				element['visited']=false;
				element['wall_highlighted-left']=false;
				element['wall_highlighted-top']=false;
				element['wall_highlighted-right']=false;
				element['wall_highlighted-bottom']=false;
				element['island_highlighted']=false;
				element['root_highlight']=false;
				element['corner_checked']=false;
				element['roothint']="";
			});
		});
	}
	async function highlightEntity(x:number,y:number){
		newBoardClass.current = [...boardClass];
		event.preventDefault();

		clearHighlight();

		isHighlighting.current = true;

		if(newBoardClass.current[x][y]['wall']){
			highlightWall([x,y])
		}
		if(isNumber(board.current[x][y]) || board.current[x][y] == " ●"){
			highlightIsland([x,y])
		}

		setBoardClass(newBoardClass.current)
	}
	function highlightWall(square:number[]) {
		const queue = [square];

		for (let i = 0; i < queue.length; i++) {
			const value = queue[i];

			newBoardClass.current[value[0]][value[1]].visited = true;
			let neighboringSquare = [];

			Object.entries(directions).forEach(async([direction,coord]) => {
				newBoardClass.current[value[0]][value[1]]['wall_highlighted-'+direction] = true;
				if(newBoardClass.current[value[0]+coord[0]] == undefined) return;

				neighboringSquare = newBoardClass.current[value[0]+coord[0]][value[1]+coord[1]];
				if(neighboringSquare== undefined) return;
				if(neighboringSquare.visited){
					newBoardClass.current[value[0]][value[1]]['wall_highlighted-'+direction]=false;
					newBoardClass.current[value[0]+coord[0]][value[1]+coord[1]]['wall_highlighted-'+inverseDirections[direction]]=false;
					return;
				}

				// hightlight possible moves excluding corners
				if(
					board.current[value[0]+coord[0]][value[1]+coord[1]] == '  ' &&
					!neighboringSquare.corner_checked
				){
					neighboringSquare.corner_checked = true;
					if(!isCorner(value[0]+coord[0],value[1]+coord[1])){
						newBoardClass.current[value[0]+coord[0]][value[1]+coord[1]].island_highlighted = true;
					}
				}

				if(!neighboringSquare.wall) return;

				queue.push([value[0]+coord[0],value[1]+coord[1]])
			});
		}


	}
	async function highlightIsland(square:number[], isIgnoreIsles = false) {
		// return new Promise(async (resolve)=>{
			try{
				let queue = [square.toString()];
				const blankQueue:number[][] = [];
				let remainder = 0;
				let hintVal = remainder;
				let hintCells = [];

				//highlight the hint square and isle squares
				for (let i = 0; i < queue.length; i++) {
					const value = queue[i].split(',');
					value[0] = parseInt(value[0]);
					value[1] = parseInt(value[1]);

					newBoardClass.current[value[0]][value[1]].visited = true;
					newBoardClass.current[value[0]][value[1]].island_highlighted = true;

					if(isNumber( board.current[value[0]][value[1]] )){
						hintCells.push(queue[i]);
					}

					Object.values(directions).forEach((coord:number[]) => {
						if(newBoardClass.current[value[0]+coord[0]] == undefined) return; //edge
						const neighboringSquare = newBoardClass.current[value[0]+coord[0]][value[1]+coord[1]];
						const newCoord = [value[0]+coord[0],value[1]+coord[1]];

						if(queue.includes(newCoord.toString())) return;
						if(neighboringSquare== undefined) return; //edge

						if(neighboringSquare.wall) return;
						// if(neighboringSquare.roothint !== "" && neighboringSquare.roothint !== square.toString()){
						// 	throw 1;
						// }
						if(neighboringSquare.visited) return;

						if(board.current[value[0]+coord[0]][value[1]+coord[1]]== "  " || isIgnoreIsles){
							newBoardClass.current[value[0]+coord[0]][value[1]+coord[1]].visited=true
							blankQueue.push([value[0]+coord[0],value[1]+coord[1]])
						}else{
							queue.push(newCoord.toString());
						}
					});

					remainder++;
					// if(isIgnoreIsles) break;
					// if(remainder==0) break;
				}

				$(`#item-${square[0]}_${square[1]}`).css('--count', "'"+(remainder)+"'")
				newBoardClass.current[square[0]][square[1]].root_highlight = true;


				if(hintCells.length!==1) throw 1;

				let value = hintCells[0].split(',');
				hintVal = board.current[value[0]][value[1]];
				remainder = hintVal-remainder;

				// assign island with hint
				queue.map((v,k)=>{
					let cellCoord = v.split(',');
					newBoardClass.current[cellCoord[0]][cellCoord[1]].roothint = hintCells[0];
				})


				if(remainder <= 0){
					return (remainder);
					// return;
				}

				blankQueue.forEach((value) => {
					value.push(remainder)
					newBoardClass.current[value[0]][value[1]]['visited'] = false;
				});

				queue = blankQueue;

				let spaceCtr = 0;

				//highlight blank squares
				for (let i = 0; i < queue.length; i++) {
					const value = queue[i];

					if(newBoardClass.current[value[0]][value[1]].visited) continue;
					if(!isValidBlank(value, isIgnoreIsles)) continue;

					newBoardClass.current[value[0]][value[1]].visited = true;
					newBoardClass.current[value[0]][value[1]]['island_highlighted'] = true;
					newBoardClass.current[value[0]][value[1]].roothint = hintCells[0];

					Object.values(directions).forEach((coord:number[]) => {
						if(newBoardClass.current[value[0]+coord[0]] == undefined) return;
						const neighboringSquare = newBoardClass.current[value[0]+coord[0]][value[1]+coord[1]];
						const newCoord = [value[0]+coord[0],value[1]+coord[1]];
						if(neighboringSquare== undefined) return;

						if(neighboringSquare.wall) return;
						if(neighboringSquare.roothint !== "" && neighboringSquare.roothint !== hintCells[0]){
							throw 1;
						}
						if(neighboringSquare.visited) return;
						if(isNumber(board.current[value[0]+coord[0]][value[1]+coord[1]])) return;


						if(value[2]==1) return;
						const r = value[2]-1

						queue.push([value[0]+coord[0],value[1]+coord[1], r])
					});
					spaceCtr++
				}
				remainder-=spaceCtr;
				return(remainder)

			}catch(ex){
				return(ex);
			}finally{
				// console.log('highlightIsland')
			}

		// })
	}
	function isValidBlank(value:number[], isIgnoreIsles = false){
		let response = true;

		Object.values(directions).forEach((coord:number[]) => {
			if(newBoardClass.current[value[0]+coord[0]] == undefined) return;

			const neighboringSquare = newBoardClass.current[value[0]+coord[0]][value[1]+coord[1]];
			if(neighboringSquare== undefined) return;
			if(neighboringSquare.visited) return;
			if(neighboringSquare.wall) return;
			if(board.current[value[0]+coord[0]][value[1]+coord[1]] == "  ") return;
			if(isIgnoreIsles && board.current[value[0]+coord[0]][value[1]+coord[1]] == " ●") return;

			response = false;
			return 0;
		});

		return response;
	}


	function checkHas1Wall(square:number[]){
		return new Promise(async(resolve)=>{

		// console.log('checkHas1Wall')
			const queue = [square];
			let qString:string[] = [];

			for (let i = 0; i < queue.length; i++) {
				const value = queue[i];
				newBoardClass.current[value[0]][value[1]].visited = true;
				// newBoardClass.current[value[0]][value[1]].wall_highlighted = true;
				let neighboringSquare = [];


				Object.values(directions).forEach((coord) => {
					const newCoord = [value[0]+coord[0],value[1]+coord[1]];
					if(qString.includes(newCoord.toString())) return;

					if(newBoardClass.current[value[0]+coord[0]] == undefined) return;
					neighboringSquare = newBoardClass.current[value[0]+coord[0]][value[1]+coord[1]];
					if(neighboringSquare== undefined) return;
					if(neighboringSquare.visited) return
					if(!neighboringSquare.wall) return;

					queue.push(newCoord)
					qString.push(newCoord.toString());
				});
			}
			resolve((queue.length === boardSize.current-totalClue.current))
		})
	}
	function checkFor2By2(){
		return new Promise((resolve)=>{

		// console.log('checkFor2By2')
			for (let i = 0; i < board.current.length - 1; i++) {
				for (let j = 0; j < board.current[i].length - 1; j++) {
					const cell1 = board.current[i][j];
					const cell2 = board.current[i][j + 1];
					const cell3 = board.current[i + 1][j];
					const cell4 = board.current[i + 1][j + 1];

					if ([cell1, cell2, cell3, cell4].every(cell => cell==" ■")) {
						resolve(false);
					}
				}
			}
			resolve(true);
		})
	}
	function checkHintsSatified(){
		return new Promise(async (resolve)=>{

		// console.log('checkHintsSatified')
			let ctr:number=0;
			for (let index = 0; index < hints.current.length; index++) {
				const element = hints.current[index];
				ctr = await highlightIsland(element, true)

				if(ctr==0) continue;

				resolve(false);
				return;
			}
			resolve(ctr==0)
		})
	}
	function isCorner(x:number,y:number){
		// return new Promise(async (resolve)=>{
			try{

				// console.log('isCorner')
				Object.entries(CORNERS).forEach(([name, coord]) => {
					if(board.current[x+coord[0]] == undefined) return;
					const corner = board.current[x+coord[0]][y+coord[1]]
					if(corner !=' ■') return;
					const horizontal = board.current[x][y+coord[1]]
					if(horizontal!=' ■') return;
					const vertical = board.current[x+coord[0]][y]
					if(vertical!=' ■') return;

					throw true;
				});
				return (false)
			}catch(ex){
				return(ex)
			}
		// })
	}
	function randomFetch(){
		// console.log('randomFetch')
		// 2005 to present
		let minYr = 2005;

		let the_difficulty = Math.floor(Math.random() * difficulties.length);

		let maxYr;
		let year;
		let month;
		let day;
		let the_date;

		do{
			maxYr = new Date().getFullYear();
			year = Math.floor(Math.random() * (maxYr-minYr+1))+minYr;
			month = (Math.floor(Math.random() * 12)+1).toString().padStart(2, '0');
			day = (Math.floor(Math.random() * 2)+30).toString().padStart(2, '0');
			the_date = new Date(`${year}/${month}/${day}`);

		}while(the_date.getTime() > Date.now())

		difficulty.current = difficulties[the_difficulty];
		date.current = the_date;

		gotoNewPage()
	}
	async function gotoNewPage(){
		// console.log('gotoNewPage')
		const slashDate = `${date.current.getFullYear()}/${date.current.getMonth()+1}/${date.current.getDate()}`;
		const newUrl = `/board/${difficulty.current}/${slashDate}`;
		$('.modal').modal('hide')
		// newPageLoader.current = $loading.show()

		// workaround to re-render the page when backing page
		navigate("/toypage");
		await sleep(10);

		navigate(newUrl, { replace: true, state: { difficulty: newDifficulty,  date:slashDate} });
		return
	}

	function redo(){
		// console.log('redo')
		const cell:number[] = move_r.current.pop()??[];
		if(cell.length==0) return;
		move.current.push(cell);
		setSquare(cell[0], cell[1], 'up');
	}
	function undo(){
		// console.log('undo')
		const cell:number[] = move.current.pop()??[];
		if(cell.length==0) return;
		move_r.current.push(cell);
		setSquare(cell[0], cell[1], 'down');
	}
	async function recordWin(){

		// console.log('recordWin')
		const winDate = date.current.getFullYear()+ '-'+
			('0'+(date.current.getMonth()+1)).slice(-2)+ '-'+
			('0'+date.current.getDate()).slice(-2)
		let formData ={
			difficulty: difficulty.current,
			date: winDate,
			time: timerval1
		}

		// console.log(formData);return;

		try {
			const v = await axios.post(
				"/history/recordWin",
				formData
			)
			// console.log(v.data)
		} catch (err) {
			console.log(err);
		} finally {
		}

	}
	function focusPage(){
		// console.log('focusPage')
		// Code to execute when the tab gains focus
		// console.log('Tab is now focused');

		const tagName = document.activeElement
		if(timerRunning.current && interval1.current === null){
			interval1.current = setInterval(()=>{setTimerVal1(prev=>prev+1)}, 1000);
		}
	}
	function unfocusPage(event){
		// console.log('unfocusPage')
		// Code to execute when the tab loses focus
		// console.log('Tab is now blurred');
		const tagName = document.activeElement.tagName
		if(tagName === "BODY" ) return; // dont stop clock if focused element is part of the newPageLoader
		clearInterval(interval1.current);
		interval1.current = null
	}
	function scrollZoom(ev){
		// console.log('scrollZoom')
		if($("#gameboard").hasClass('won')) return;

		let newBoardZoom = boardZoom;
		if(ev.deltaY>0 && minZoom.current < newBoardZoom){
			newBoardZoom-=2;
			newBoardZoom = Math.max(minZoom.current, newBoardZoom)
		}else if(ev.deltaY<0 && newBoardZoom < maxZoom.current){
			newBoardZoom+=2;
			newBoardZoom = Math.min(newBoardZoom,maxZoom.current)
		}
		setBoardZoom(prev => prev = newBoardZoom)
	}
	function showNewBoard(ev){
		// console.log('showNewBoard')
		$("#newBoardModal").modal('show');
		// $('.modal-backdrop').attr(`data-${scopeId}`,"")
	}
	function showHelp(ev){
		$("#helpModal").modal('show', {});
	}
	function handleDifficulty(ev){
		setDifficulty(ev.target.value)
	}
	function handleZoom(ev){
		setBoardZoom(ev.target.value)
	}

	// ++++++UTIL

	function sleep(ms) {
		return new Promise(resolve => setTimeout(resolve, ms));
	}
	function isNumber(value:any) {
		return !isNaN(parseFloat(value)) && isFinite(value);
	}
	function ucfirst(str) {
		if (!str) return str; // Handle empty or null strings
		return str.charAt(0).toUpperCase() + str.slice(1);
	}
	function getTimezoneOffset():string{

		// console.log('getTimezoneOffset')
		let offset = (new Date).getTimezoneOffset();
		let sign = offset<0?'+':'-';
		let hour = ('0'+Math.abs(offset/60)).slice(-2);
		let minute = ('0'+offset%60).slice(-2);
		return `${sign}${hour}:${minute}`;
	}
	function array2Class(x:number, y:number){
		if(boardClass[x] == undefined) return "";

		const arr = boardClass[x][y];
		if(boardClass[x][y] == undefined) return "";

		let className = "";
		Object.entries(arr).forEach(([key,value])=>{
			if(!value) return;
			className += key+" ";
		})
		return className;
	}
	function exactMod(str:string, event:KeyboardEvent):boolean{

		let ret = true;

		if(str.includes('c')){
			ret = ret && event.ctrlKey;
		}else{
			ret = ret && !event.ctrlKey;
		}
		if(str.includes('a')){
			ret = ret && event.altKey;
		}else{
			ret = ret && !event.altKey;
		}
		if(str.includes('s')){
			ret = ret && event.shiftKey;
		}else{
			ret = ret && !event.shiftKey;
		}
		return ret;
	}

	// ------UTIL

	// ++++++PINCH

	// Global vars to cache event state
	const evCache = useRef([]);
	const prevDiff = useRef(100000);
	const [prevCoord, setPrevCoord] = useState([100000,100000, true]);
	// Install event handlers for the pointer target
	const el = useRef(null);


	function pointerdownHandler(ev) {
		// The pointerdown event signals the start of a touch interaction.
		// This event is cached to support 2-finger gestures
		evCache.current.push(ev);
	}
	function pointermoveHandler(ev) {
		// console.log('pointermoveHandler')
		// This function implements a 2-pointer horizontal pinch/zoom gesture.
		//
		// If the distance between the two pointers has increased (zoom in),
		// the target element's background is changed to "pink" and if the
		// distance is decreasing (zoom out), the color is changed to "lightblue".
		//
		// This function sets the target element's border to "dashed" to visually
		// indicate the pointer's target received a move event.
		//   ev.target.style.border = "dashed";

		// Find this event in the cache and update its record with this event
		const index = evCache.current.findIndex(
			(cachedEv) => cachedEv.pointerId === ev.pointerId,
		);
		evCache.current[index] = ev;

		  // If two pointers are down, check for pinch gestures
		if (evCache.current.length === 2) {
			if($("#gameboard").hasClass('won')) return;

			// setRerender(prev => prev=(prev+1)/100)
			// Calculate the distance between the two pointers
			const curDiff = Math.sqrt(Math.pow(evCache.current[0].clientX - evCache.current[1].clientX,2)+Math.pow(evCache.current[0].clientY - evCache.current[1].clientY,2));
			if(prevDiff.current !== 100000){
				let newBoardZoom = boardZoom;
				let newZoom = newBoardZoom + ((curDiff-prevDiff.current)/8);

				newZoom = Math.min(newZoom, maxZoom.current);
				newZoom = Math.max(minZoom.current, newZoom);
				newZoom = parseFloat(newZoom.toFixed(1))
				// console.log(newZoom);
				setBoardZoom(prev => prev = newZoom);
			}

			// Cache the distance for the next move event
			prevDiff.current = curDiff;
		}
		else if(evCache.current.length === 1){
			let xCoord = evCache.current[0].clientX;
			let yCoord = evCache.current[0].clientY;
			if(prevCoord[0] !== 100000){
				let xDiff = xCoord - parseFloat(prevCoord[0]);
				let yDiff = yCoord - parseFloat(prevCoord[1]);

				//make less sensitive
				const moveDiff = Math.sqrt(Math.pow(xDiff,2) + Math.pow(yDiff,2));
				if(prevCoord[2]){
					if(moveDiff<20) return;
					// prevCoord[2] = false;
					setPrevCoord(prev => prev = {...prev,2:false});
				}

				const boardWrapper = document.getElementById('wrap_board');
				const mainWrapper = document.querySelector('.content');
				mainWrapper?.scrollBy({top: -yDiff})
				boardWrapper?.scrollBy({left: -xDiff})
			}
			// prevCoord[0] = xCoord;
			// prevCoord[1] = yCoord;

			setPrevCoord(prev => prev = {...prev, 0:xCoord, 1:yCoord});
		}
	}
	function pointerupHandler(ev) {
		// Remove this pointer from the cache and reset the target's
		// background and border

		// Remove this event from the target's cache
		const index = evCache.current.findIndex(
			(cachedEv) => cachedEv.pointerId === ev.pointerId,
		);
		evCache.current.splice(index, 1);

		//   ev.target.style.background = "white";
		//   ev.target.style.border = "1px solid black";

		// If the number of pointers down is less than two then reset diff tracker
		if (evCache.current.length != 2) {
			prevDiff.current = 100000;
		}
		if (evCache.current.length != 1) {
			setPrevCoord([100000,100000, true]);
		}

	}

	// ------PINCH ACTION


	return (<AppLayout
		tabIndex='0'
		onBlur={unfocusPage} onFocus ={focusPage}
		// @keyup.ctrl.z.exact='undo()'
		// @keyup.ctrl.shift.z.exact='redo()' @keyup.ctrl.y.exact='redo()'
		// @keyup.shift.alt.r.exact="randomFetch"
		// @wheel.keyup.ctrl.stop.prevent="scrollZoom($event)"
	>
		<div id='boardWrapper'
			onClick={resetHighlighting}
		>
			<div className="">
				<div className="d-flex justify-between items-baseline">
					<h4>{ ucfirst(urlParams.size||'small') }: { dateFilter.current } </h4>
					<button type="button" className="btn btn-outline-primary" onClick={showHelp} style={{fontSize:'1.5em'}}>&#9432;</button>
				</div>
				<div id='wrap_gameactions'>
					<div id='fullboardchange' style={{margin: '1em auto', textAlign: 'center'}}>
						<button type="button" className='btn btn-primary' onClick={showNewBoard} id="btnNew">New</button>
						<button type="button" className='btn btn-success' onClick={reset}	 id="btnReset" >Reset</button>
						<button type="button" className='btn btn-success' onClick={saveBoard} id="btnSave" >Save</button>
						<button type="button" className='btn btn-success' onClick={loadBoard} id="btnLoad" >Load</button>
					</div>
					<div style={{marginBottom: '.25em'}}>
						<div style={{width: '20em', display:'flex', margin:'auto', alignItems: 'center', justifyContent: 'space-around'}}>
							<div style={{fontFamily: 'monospace', fontSize: '1.5em', opacity: '.6'}}>{gameTimer}</div>
							<div>
								<input type='button' id="btnUndo" className="btn btn-primary" value="<<" title='Undo' onClick={undo} />
								<input type='button' id="btnRedo" className="btn btn-primary" value=">>" title='Redo' onClick={redo} />
							</div>
						</div>
					</div>
					{/* <input type="range" name="" id="rangeZoom"  min={minZoom.current} max={maxZoom.current} step=".1"
						onChange={handleZoom}
						value={boardZoom}
						disabled style={{width:'100%'}}
					/> */}
					{/* boardZoom {boardZoom} <br />
					prevDiff {prevDiff.current}<br/>
					prevCoord[{prevCoord[0]},{prevCoord[1]}] */}
				</div>
				<div id="wrap_board"
					onPointerDown=	{pointerdownHandler}
					onPointerMove=	{pointermoveHandler}
					onPointerUp=	{pointerupHandler}
				>
					<table id='gameboard'>
						<tbody>
							{board.current.map((row,x)=>
								<tr key={x}>
									{row.map((cell, y)=>
										<td
											key={y}
											onClick={()=>setSquare(x, y)}
											onContextMenu={()=>highlightEntity(x,y)}
											className={"square "+array2Class(x,y)}
											id={`item-${x}_${y}`}
											title={`${x},${y}` }
										>
											{ board.current[x][y]}
										</td>
									)}
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>
			{/* <!-- Modal --> */}
			<div className="modal fade" id="exampleModal" tabIndex={-1} aria-labelledby="exampleModalLabel" aria-hidden="true"

			>
				<div className="modal-dialog">
					<div className="modal-content">
					<div className="modal-header">
						<h5 className="modal-title" id="exampleModalLabel">Congratulation</h5>
						<button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
					</div>
					<div className="modal-body">
						You Won!
					</div>
					<div className="modal-footer">
						<button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
					</div>
					</div>
				</div>
			</div>
			<div className="modal fade" id="helpModal" tabIndex={-1} aria-labelledby="helpModalLabel" aria-hidden="true">
				<div className="modal-dialog">
					<div className="modal-content">
					<div className="modal-header">
						<h5 className="modal-title" id="helpModalLabel">Help</h5>
						<button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
					</div>
					<div className="modal-body">
						<ul>
							<li>Wall cells are full filled cell</li>
							<li>Hint cells are cell with a number.</li>
							<li>Island cells are cell with a dot.</li>
							<li>Click/tap a cell to fill a wall. Click/tap again to turn it to island. Click/tap again to return it to empty.</li>
							<li>HINT cell + rightclick/longpress = show possible move and count island size. </li>
							<li>WALL cell + rightclick/longpress = highlight contigous wall. </li>
							<li>Ctrl+Z = Undo</li>
							<li>Ctrl+Y or Ctrl+Shft+Z = Redo</li>
							<li>The first few walls are filled in.</li>

						</ul>
					</div>
					<div className="modal-footer">
						<button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
					</div>
					</div>
				</div>
			</div>
			<div className="modal fade" id="newBoardModal" tabIndex={-1} aria-labelledby="newBoardModal" aria-hidden="true"
			>
				<div className="modal-dialog">
					<div className="modal-content">
					<div className="modal-header">
						<h5 className="modal-title" id="newBoardModalLabel">New Board</h5>
						<button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
					</div>
					<div className="modal-body">
						<table id='tbl_filter' style={{width:'100%'}}>
							<tbody>
								<tr>
									<td>
										Size <br/>
										<div className="flex justify-center">
											<div className="wrap_option ml-auto mr-auto">
												{difficulties.map((d, k)=>
													<label key={k}>
														<input type="radio" name="" value={d} checked={newDifficulty===d}
															onChange={handleDifficulty}
														/>
														{ ucfirst(d) }
													</label>
												)}
											</div>
										</div>
									</td>
								</tr>
								<tr>
									<td>
										Date <br />
										<div className="flex justify-center">
											<ThemeProvider theme={theme}>
												<LocalizationProvider dateAdapter={AdapterDayjs}>
													<DateCalendar value={dayjs(date.current)} onChange={d => date.current=d['$d']}
														maxDate={dayjs(new Date())}
														minDate={dayjs('2005-01-01')}
													/>
												</LocalizationProvider>
											</ThemeProvider>
										</div>
										{/* <VueDatePicker id='api_date' v-model="date" inline auto-apply :enable-time-picker="false"
											className="justify-center"
											:dark="isDark" week-start="0"
											:min-date="new Date('2005/01/01')"
											:max-date="new Date()"
										></VueDatePicker> */}
									</td>
								</tr>
							</tbody>
						</table>
					</div>
					<div className="modal-footer">
						<button type='button' className='btn btn-primary' onClick={gotoNewPage} >Submit</button>
						<input type='button' value='Random' className='btn btn-primary' onClick={randomFetch} />
						<button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
					</div>
					</div>
				</div>
			</div>
		</div>
	</AppLayout>);

}

export default Board;