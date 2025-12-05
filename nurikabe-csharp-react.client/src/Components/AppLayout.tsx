import Header from "../Components/Header.tsx";
import Sidebar from "../Components/Sidebar.tsx";
import Main from "../Components/Main.tsx";
import '../Components/Styles/AppLayout.css'
import { useEffect } from "react";
import "https://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js"
import { useNavigate } from "react-router-dom";


function AppLayout(props:any) {

	const navigate = useNavigate();

    //mount
    useEffect(()=>{
        const sidebar = document.getElementById("sidebar");
        const toggleBtn = document.getElementById("toggleBtn");
        const overlay = document.getElementById("overlay");


        toggleBtn.addEventListener("click", toggleSidebar);
        overlay.addEventListener("click", closeSidebar);

        /* Close the mobile menu when resizing to desktop */
        window.addEventListener("resize", () => {
            if (window.innerWidth > 768) {
                closeSidebar;
            }
        });


    },[])

	window.onpopstate = async (ev) => {
        // const loc = location;
        // navigate("/");
        // await sleep(10);
        // console.log(loc)
        // navigate(location, {replace: true})
	}

	function sleep(ms) {
		return new Promise(resolve => setTimeout(resolve, ms));
	}
    function closeSidebar(){
        sidebar.classList.remove("open");
        overlay.classList.remove("visible");
    }
    function toggleSidebar() {
        if (window.innerWidth <= 768) {
            sidebar.classList.toggle("open");
            overlay.classList.toggle("visible");
        } else {
            sidebar.classList.toggle("collapsed");
        }
    }

    return (
    <>
        <div className="layout" {...props}>
            {/* <Head/> */}

            <Sidebar/>
            <main>
                <Header/>
                <Main>{props.children}</Main>
            </main>

        </div>
        <div id="overlay"></div>
    </>
    );
}

export default AppLayout;