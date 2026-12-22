import { Suspense } from 'react'
import { Screen } from 'toto-design'
import { NewTaskPage } from '../../../components/newTask/NewTaskPage'

/** The New coding task page (F02). Not in the side menu: the dashboard's "New task" button opens it. The Suspense is needed because the page reads the URL (`?repo=`). */
export default function NewTaskRoute() {

    return (
        <Screen>
            <Suspense>
                <NewTaskPage />
            </Suspense>
        </Screen>
    )
}
