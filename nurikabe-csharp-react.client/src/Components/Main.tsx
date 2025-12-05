import Footer from "../Components/Footer.tsx";
function Main(props:any) {
    return (
        <div className='content'>
            {props.children}
            {/* <Footer/> */}
        </div>
    );
}

export default Main;