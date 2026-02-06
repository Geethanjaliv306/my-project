import AddPlayers from "../components/addPlayers/index";
import CustomStatusBar from "@/components/common/customStatusBar";
import NetworkChecker from "@/components/common/networkChecker";
import Header from "@/components/header";

export default function AddNewPlayer() {
    return (
        <CustomStatusBar>
           <Header/>
           <AddPlayers/>
           <NetworkChecker/>
        </CustomStatusBar>
    )
}