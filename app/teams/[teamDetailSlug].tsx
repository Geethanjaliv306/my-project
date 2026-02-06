import { useLocalSearchParams } from "expo-router";
import TeamsDetail from '../../components/teams/teamsDetail'
import CustomStatusBar from "@/components/common/customStatusBar";
import NetworkChecker from "@/components/common/networkChecker";

export default function TeamsDetailPage() {
    const { teamSlug } = useLocalSearchParams();
    return (
            <CustomStatusBar>
                <TeamsDetail/>
                <NetworkChecker/>
            </CustomStatusBar>     
    )
}