import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useState } from "react";
import styles from "@/styles/pages/configurationApi.module.scss";

export default function ApiConfigurationWidget() {
    const [ currentTypeAPI, setCurrentTypeAPI ] = useState<string>("GET");
    const typesAPI: string[] = [ "GET", "POST", "PUT", "DELETE", "PATCH" ];
    return (
        <div className={ styles.fullScreen }>
            <p className='title'>Настройки эндпоинта</p>
            <div className='card'>
                <p>Маршрут</p>
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger className="plus-button">
                        {currentTypeAPI}
                    </DropdownMenu.Trigger>

                    <DropdownMenu.Content className="dropdown">
                        <DropdownMenu.Group>
                            {
                                typesAPI.map((type: string) => (
                                    <DropdownMenu.Item onSelect={ () => setCurrentTypeAPI(type) }>{type}</DropdownMenu.Item>
                                ))
                            }
                        </DropdownMenu.Group>
                    </DropdownMenu.Content>
                </DropdownMenu.Root>
            </div>
            <div className='card'>
                <p>Описание</p>
                <textarea
                    rows={ 5 }
                />
            </div>
            <div className='card'>
                <p>Параметры запроса</p>
            </div>

        </div>
    );
}