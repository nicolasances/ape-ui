import { Screen } from 'toto-design'
import { NewTaskPage } from '../../../components/newTask/NewTaskPage'

/** The New coding task page (F02). Not in the side menu: the dashboard's "New task" button opens it. */
export default function NewTaskRoute() {

    return (
        <Screen>
            <NewTaskPage />
        </Screen>
    )
}
