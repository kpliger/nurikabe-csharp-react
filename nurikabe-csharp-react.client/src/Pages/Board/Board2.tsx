import React, { useState, useRef, useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import './board.css'
import AppLayout from "../../Components/AppLayout";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function Board(props:any) {
	const navigate = useNavigate();

	const urlParams = useParams();
	const isInitialized = useRef(false);

	// const $loading = useLoading({});
	let scopeId:string = "";
	const zoomed = useRef(false);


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

	const boardClass:any = useRef([]);
	const boardZoom = useRef(30);
	const maxZoom = useRef(40);
	const minZoom = useRef(6);
	const newPageLoader = useRef('');

	// const isDark = useDark()
	// const toggleDark = useToggle(isDark)

	const minDate = useRef(new Date("2005/01/01").getTime());
	const maxDate = useRef(Date.now());
	const difficulties = ['small', 'medium', 'large', 'mixed'];
	const [rerender, setRerender] = useState<boolean>(true)

	const [startDate, setStartDate] = useState(new Date());


	// $(document).on('show.bs.modal', '.modal', async (event) =>{
	// 	await sleep(1)
	// 	$('.modal-backdrop').attr(`data-${scopeId}`,"")
	// })

	useEffect(()=>{

		// asdf.current++;
		// console.log('rerendering')
	})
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
		date.current = new Date(initDate);
		if(date.current.toString() == 'Invalid Date'){
			if(urlParams.day!==null && urlParams.day!==undefined){
				navigate(`/board/${difficulty.current}`)
				return;
			}else{
				date.current = new Date();
			}

		}else if(date.current.getTime()<minDate.current || date.current.getTime()>maxDate.current){
			navigate(`/board/${difficulty.current}`)
			return;
		}

		el = document.getElementById("wrap_board");
		el.onpointerdown = pointerdownHandler;
		el.onpointermove = pointermoveHandler;

		// Use same handler for pointer{up,cancel,out,leave} events since
		// the semantics for these events - in this app - are the same.
		el.onpointerup = pointerupHandler;
		el.onpointercancel = pointerupHandler;
		// el.onpointerout = pointerupHandler; kpl(2025-11-07): commented because it's firing too much
		el.onpointerleave = pointerupHandler;

		$('main').css('overflow', 'auto')
		$('main').css('height', 'calc(100vh - 1em)')

		// scopeId = Object.keys($("#nurikabe").data()).find(elem => elem.includes('v-'));

		$('.modal-backdrop').remove()

		isInitialized.current = true;
		// clearBoard(board.current)
		// console.log(boardClass.current)
		findPuzzleByDate()

	}, [])
	useEffect(()=>{
		return ()=>{
			// if(newPageLoader.current === undefined) return
			// newPageLoader.current.hide()
		}
	},[])

	// useEffect(()=>{
	// 	console.log('board effect run')
	// 	clearBoard(board.current);
	// 	setRerender(prev=>prev=!prev)

	// }, [board])
	useEffect(()=>{
		// console.log('timer effect')
		let second =  String(timerval1%60).padStart(2,'0');
		let minute =  String(parseInt(timerval1/60)).padStart(2,'0');
		setGameTimer(minute+":"+second);
	}, [timerval1])

	useEffect(()=>{
		// console.log(boardZoom);
		// $('#gameboard').css('transform', 'scale('+boardZoom+')');
		$('#nurikabe').css('--sqr_size', boardZoom+'px');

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

	if(!isInitialized.current){
		clearBoard(board.current)
		// console.log('kpl')
	}

	async function findPuzzleByDate(){
		// console.log('findPuzzleByDate')
		let slashDate = date.current.getFullYear()+"/"+
			(date.current.getMonth()+1)+"/"+
			date.current.getDate();
		dateFilter.current = slashDate;
		setDifficulty(difficulty.current);

		// const loader = $loading.show();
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
			$('#nurikabe').css('--col_count', w);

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
			// $('#newBoardModal').modal('hide');
			// loader.hide();
			// setRerender(prev => prev=!prev)
		}
	}

	function saveBoard(){
		localStorage.setItem('board', JSON.stringify(board.current??[[' ']]));
		localStorage.setItem('move', JSON.stringify(move.current??[[' ']]));
		$("#btnLoad").prop('disabled', false)
	}
	function loadBoard(){
		board.current = JSON.parse(localStorage.getItem('board')??"[[ ]]");
		move.current = JSON.parse(localStorage.getItem('move')??"[[ ]]");
		move_r.current = [];

		board.current.map((row,x)=>
			row.map((cell, y)=>
				boardClass.current[x][y]['wall'] = board.current[x][y] == ' ■'
			)
		)
		setRerender(prev => prev=!prev)
	}

	function clearBoard(newBoard:any){
		// console.log('clearBoard')
		totalClue.current = 0;
		boardSize.current = 0;
		hints.current = [];
		boardClass.current = [[]]
		newBoard.forEach((row:any,indexX:number) => {
			boardClass.current[indexX] = [];
			row.forEach((column:any, indexY:number) =>{
				boardClass.current[indexX][indexY] = {
					square: true,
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
					hint: isNumber(column)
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


		boardSize.current = (newBoard.length)*(newBoard[0].length)
		isHighlighting.current = false;
		autofill();
	}
	function resetHighlighting(){
		// console.log('resetHighlighting');
		if(!isHighlighting.current) return;
		clearHighlight();
		isHighlighting.current = false;
		// setRerender(prev => prev=!prev)

	}

	async function setSquare(x:number, y:number, state=''){

		setRerender(prev => prev=!prev)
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
		// console.log(move.current);

		boardClass.current[x][y]['wall'] = board.current[x][y] == ' ■'

		setTimeout(validateBoard, 10);
	}
	function clearHighlight(){
		boardClass.current.forEach((row:any) => {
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
		setRerender(prev => prev=!prev)
		event.preventDefault();

		clearHighlight();

		isHighlighting.current = true;

		if(boardClass.current[x][y]['wall']){
			highlightWall([x,y])
		}
		if(isNumber(board.current[x][y])){
			highlightIsland([x,y])
		}

	}
	function highlightWall(square:number[]) {
		const queue = [square];

		for (let i = 0; i < queue.length; i++) {
			const value = queue[i];

			boardClass.current[value[0]][value[1]].visited = true;
			let neighboringSquare = [];

			Object.entries(directions).forEach(async([direction,coord]) => {
				boardClass.current[value[0]][value[1]]['wall_highlighted-'+direction] = true;
				if(boardClass.current[value[0]+coord[0]] == undefined) return;

				neighboringSquare = boardClass.current[value[0]+coord[0]][value[1]+coord[1]];
				if(neighboringSquare== undefined) return;
				if(neighboringSquare.visited){
					boardClass.current[value[0]][value[1]]['wall_highlighted-'+direction]=false;
					boardClass.current[value[0]+coord[0]][value[1]+coord[1]]['wall_highlighted-'+inverseDirections[direction]]=false;
					return;
				}

				// hightlight possible moves excluding corners
				if(
					board.current[value[0]+coord[0]][value[1]+coord[1]] == '  ' &&
					!neighboringSquare.corner_checked
				){
					neighboringSquare.corner_checked = true;
					if(!isCorner(value[0]+coord[0],value[1]+coord[1])){
						boardClass.current[value[0]+coord[0]][value[1]+coord[1]].island_highlighted = true;
					}
				}

				if(!neighboringSquare.wall) return;

				queue.push([value[0]+coord[0],value[1]+coord[1]])
			});
		}

		// console.log('highlightWall', boardClass.current[0][0])

	}
	async function highlightIsland(square:number[], isIgnoreIsles = false) {
		// return new Promise(async (resolve)=>{
			try{
				let queue = [square.toString()];
				const blankQueue:number[][] = [];
				let remainder = parseFloat(board.current[square[0]][square[1]]);
				let hintVal = remainder;

				//highlight the hint square and isle squares
				for (let i = 0; i < queue.length; i++) {
					const value = queue[i].split(',');
					value[0] = parseInt(value[0]);
					value[1] = parseInt(value[1]);

					boardClass.current[value[0]][value[1]].visited = true;
					boardClass.current[value[0]][value[1]].island_highlighted = true;
					boardClass.current[value[0]][value[1]].roothint = square.toString();

					Object.values(directions).forEach((coord:number[]) => {
						if(boardClass.current[value[0]+coord[0]] == undefined) return; //edge
						const neighboringSquare = boardClass.current[value[0]+coord[0]][value[1]+coord[1]];
						const newCoord = [value[0]+coord[0],value[1]+coord[1]];

						if(queue.includes(newCoord.toString())) return;
						if(neighboringSquare== undefined) return; //edge

						if(neighboringSquare.wall) return;
						if(neighboringSquare.roothint !== "" && neighboringSquare.roothint !== square.toString()){
							throw 1;
						}
						if(neighboringSquare.visited) return;
						if(isNumber(board.current[value[0]+coord[0]][value[1]+coord[1]])) return;

						if(board.current[value[0]+coord[0]][value[1]+coord[1]]== "  " || isIgnoreIsles){
							boardClass.current[value[0]+coord[0]][value[1]+coord[1]].visited=true
							blankQueue.push([value[0]+coord[0],value[1]+coord[1]])
						}else{
							queue.push(newCoord.toString());
						}
					});

					remainder=remainder-1;
					// if(isIgnoreIsles) break;
					// if(remainder==0) break;
				}

				$(`#item-${square[0]}_${square[1]}`).css('--count', "'"+(hintVal-remainder)+"'")
				boardClass.current[square[0]][square[1]].root_highlight = true;

				if(remainder <= 0){
					return (remainder);
					// return;
				}

				blankQueue.forEach((value) => {
					value.push(remainder)
					boardClass.current[value[0]][value[1]]['visited'] = false;
				});

				queue = blankQueue;

				let spaceCtr = 0;

				//highlight blank squares
				for (let i = 0; i < queue.length; i++) {
					const value = queue[i];

					if(boardClass.current[value[0]][value[1]].visited) continue;
					if(!isValidBlank(value, isIgnoreIsles)) continue;

					boardClass.current[value[0]][value[1]].visited = true;
					boardClass.current[value[0]][value[1]]['island_highlighted'] = true;
					boardClass.current[value[0]][value[1]].roothint = square.toString();

					Object.values(directions).forEach((coord:number[]) => {
						if(boardClass.current[value[0]+coord[0]] == undefined) return;
						const neighboringSquare = boardClass.current[value[0]+coord[0]][value[1]+coord[1]];
						const newCoord = [value[0]+coord[0],value[1]+coord[1]];
						if(neighboringSquare== undefined) return;

						if(neighboringSquare.wall) return;
						if(neighboringSquare.roothint !== "" && neighboringSquare.roothint !== square.toString()){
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
			if(boardClass.current[value[0]+coord[0]] == undefined) return;

			const neighboringSquare = boardClass.current[value[0]+coord[0]][value[1]+coord[1]];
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
		boardZoom.current = minZoom.current;
		setTimerVal1(0);
		timerRunning.current = false;
		clearInterval(interval1.current);
		clearBoard(board.current);

		setRerender(prev => prev = !prev)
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
		boardZoom.current = minZoom.current;

		timerRunning.current = false;
		clearInterval(interval1.current);
		// alert("You WON!");
		$("#exampleModal").modal('show')
		// console.log("You Won");

		// don't record if no user login
		if(user === null) return;
		recordWin();
	}

	function checkHas1Wall(square:number[]){
		return new Promise(async(resolve)=>{

		// console.log('checkHas1Wall')
			const queue = [square];
			let qString:string[] = [];

			for (let i = 0; i < queue.length; i++) {
				const value = queue[i];
				boardClass.current[value[0]][value[1]].visited = true;
				// boardClass.current[value[0]][value[1]].wall_highlighted = true;
				let neighboringSquare = [];


				Object.values(directions).forEach((coord) => {
					const newCoord = [value[0]+coord[0],value[1]+coord[1]];
					if(qString.includes(newCoord.toString())) return;

					if(boardClass.current[value[0]+coord[0]] == undefined) return;
					neighboringSquare = boardClass.current[value[0]+coord[0]][value[1]+coord[1]];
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
	function gotoNewPage(){
		// console.log('gotoNewPage')
		const newUrl = `/board2/${newDifficulty}/${date.current.getFullYear()}/${date.current.getMonth()+1}/${date.current.getDate()}`
		$('.modal').modal('hide')
		// newPageLoader.current = $loading.show()
		window.open(newUrl);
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
					boardClass.current[element[0]+direction[0]][element[1]+direction[1]].wall = true;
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
					boardClass.current[element[0]+corner[0]][element[1]].wall = true;
				}
				if(typeof board.current[element[0]][element[1]+corner[1]] != undefined){
					board.current[element[0]][element[1]+corner[1]] = " ■";
					boardClass.current[element[0]][element[1]+corner[1]].wall = true;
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
				boardClass.current[element[0]+directions[direction][0]][element[1]+directions[direction][1]].wall = true;
			});


		});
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

		setDifficulty(difficulties[the_difficulty]);
		date.current = the_date

		gotoNewPage()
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

		if(ev.deltaY>0 && minZoom.current < boardZoom.current){
			boardZoom.current-=2;
			boardZoom.current = Math.max(minZoom.current, boardZoom.current)
		}else if(ev.deltaY<0 && boardZoom.current < maxZoom.current){
			boardZoom.current+=2;
			boardZoom.current = Math.min(boardZoom.current,maxZoom.current)
		}
	}
	function showNewBoard(ev){
		// console.log('showNewBoard')
		$("#newBoardModal").modal('show');
		// $('.modal-backdrop').attr(`data-${scopeId}`,"")
	}
	function showHelp(ev){
		console.log('fnname')
		$("#helpModal").modal('show', {});
		// $('.modal-backdrop').attr(`data-${scopeId}`,"")
	}
	function handleDifficulty(ev){
		setDifficulty(ev.target.value)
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

	function array2Class(arr:[]){

		// console.log('array2Class')
		// console.log(boardClass.current[0][0])
		let className = "";
		Object.entries(arr).forEach(([key,value])=>{
			if(!value) return;
			className += key+" ";
		})
		return className;

	}

	// ------UTIL

	// ++++++PINCH

	// Global vars to cache event state
	const evCache = [];
	let prevDiff = 100000;
	let prevCoord = [100000,100000, true];
	// Install event handlers for the pointer target
	let el;


	function pointerdownHandler(ev) {
		// The pointerdown event signals the start of a touch interaction.
		// This event is cached to support 2-finger gestures
		evCache.push(ev);
	}
	function pointermoveHandler(ev) {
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
		const index = evCache.findIndex(
			(cachedEv) => cachedEv.pointerId === ev.pointerId,
		);
		evCache[index] = ev;

		  // If two pointers are down, check for pinch gestures
		if (evCache.length === 2) {
			if($("#gameboard").hasClass('won')) return;

			// Calculate the distance between the two pointers
			const curDiff = Math.sqrt(Math.pow(evCache[0].clientX - evCache[1].clientX,2)+Math.pow(evCache[0].clientY - evCache[1].clientY,2));

			if(prevDiff !== 100000){
				// console.log(curDiff-prevDiff)
				let newZoom = parseFloat(boardZoom.current) + ((curDiff-prevDiff)/8);
				newZoom = Math.min(newZoom, maxZoom.current);
				newZoom = Math.max(minZoom.current, newZoom);
				boardZoom.current = newZoom.toFixed(1);
			}

			// Cache the distance for the next move event
			prevDiff = curDiff;
		}
		else if(evCache.length === 1){
			let xCoord = evCache[0].clientX;
			let yCoord = evCache[0].clientY;
			if(prevCoord[0] !== 100000){
				let xDiff = xCoord - prevCoord[0];
				let yDiff = yCoord - prevCoord[1];

				//make less sensitive
				const moveDiff = Math.sqrt(Math.pow(xDiff,2) + Math.pow(yDiff,2));
				if(prevCoord[2]){
					if(moveDiff<20) return;
					prevCoord[2] = false;
				}

				const boardWrapper = document.getElementById('wrap_board');
				const mainWrapper = document.querySelector('main');
				mainWrapper.scrollBy({top: -yDiff})
				boardWrapper?.scrollBy({left: -xDiff})
			}
			prevCoord[0] = xCoord;
			prevCoord[1] = yCoord;
		}
	}
	function pointerupHandler(ev) {
		// Remove this pointer from the cache and reset the target's
		// background and border

		// Remove this event from the target's cache
		const index = evCache.findIndex(
			(cachedEv) => cachedEv.pointerId === ev.pointerId,
		);
		evCache.splice(index, 1);

		//   ev.target.style.background = "white";
		//   ev.target.style.border = "1px solid black";

		// If the number of pointers down is less than two then reset diff tracker
		if (evCache.length < 2) {
			prevDiff = 100000;
		}
		if (evCache.length < 1) {
			prevCoord = [100000,100000, true];
			// console.log('boo', ev.type)
		}
	}

	// ------PINCH ACTION

	function rerendering(){

		asdf.current++;
		// console.log(boardClass.current[0][0])
		setRerender(prev=>prev=!prev)
	}
	const asdf = useRef(0)

	return (<AppLayout
		tabIndex='0'
		onBlur={unfocusPage} onFocus ={focusPage}
		// @keyup.ctrl.z.exact='undo()'
		// @keyup.ctrl.shift.z.exact='redo()' @keyup.ctrl.y.exact='redo()'
		// @wheel.keyup.ctrl.stop.prevent="scrollZoom($event)"
		// @keyup.shift.alt.r.exact="randomFetch"
	>
		<div id='boardWrapper'
			onClick={resetHighlighting}
		>
			<div className="">
				{asdf.current}
				<button type="button" className='btn btn-primary' onClick={rerendering}>asdf</button>

				<div className="d-flex justify-between items-baseline">
					<h4>{ ucfirst(difficulty.current) }: { dateFilter.current } </h4>
					<button type="button" className="btn btn-outline-primary" onClick={showHelp} style={{fontSize:'1.5em'}}>&#9432;</button>
				</div>
				<div id='wrap_gameactions'>
					<div id='fullboardchange' style={{margin: '1em auto', textAlign: 'center'}}>
						<button type="button" className='btn btn-primary' onClick={showNewBoard}>New</button>
						<button className='btn btn-success' onClick={reset}	 id="btnReset" >Reset</button>
						<button className='btn btn-success' onClick={saveBoard} id="btnSave" >Save</button>
						<button className='btn btn-success' onClick={loadBoard} id="btnLoad" >Load</button>
					</div>
					<div style={{marginBottom: '.25em'}}>
						<div style={{width: '20em', display:'flex', margin:'auto', alignItems: 'center', justifyContent: 'space-around'}}>
							<div style={{fontFamily: 'monospace', fontSize: '1.5em', opacity: '.6'}}>{gameTimer}</div>
							<div>
								<input type='button' id="btnUndo" className="btn btn-primary" value="<<" title='Undo' onClick={undo} disabled/>
								<input type='button' id="btnRedo" className="btn btn-primary" value=">>" title='Redo' onClick={redo} disabled/>
							</div>
						</div>
					</div>
				</div>
				<div id="wrap_board">
					<table id='gameboard'>
						<tbody>
							{board.current.map((row,x)=>
								<tr key={x}>
									{row.map((cell, y)=>
										<td
											key={y}
											onClick={()=>setSquare(x, y)}
											onContextMenu={()=>highlightEntity(x,y)}
											className={array2Class(boardClass.current[x][y])}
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
										<div className="flex">
											<div className="wrap_option ml-auto mr-auto">
												{difficulties.map((d)=>
													<label>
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
										Date
										<DatePicker selected={date.current} onChange={(prev) => setStartDate(prev)} />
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